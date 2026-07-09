import type OpenAI from 'openai';
import type {
  AgentContext,
  ToolRegistry,
  NovelTool,
  ToolRegistryEntry,
} from '../../types/tool';
import type { Message, StreamEvent, ToolCall } from '../../types/message';
import type { Chapter, WritingPreferences } from '../../types/global';
import type { StyleFingerprint } from '../../types/fingerprint';
import { streamChat } from '../api/streaming';
import { compactChatHistoryByTokens } from '../compact/autoCompact';
import { buildTieredContext, toolToOpenAITool } from './contextManager';
import { getToolsForMode } from './modeManager';
import { isAbortError } from '../../utils/errors';
import { calculateHistoryBudget } from './tokenBudget';
import { estimateMessageTokens } from '../../utils/tokenCount';
import { MAX_CHAT_ROUNDS, DEFAULT_MODEL, DEFAULT_MAX_TOKENS, DEFAULT_TEMPERATURE } from '../../consts/product';
import i18n from '../../i18n';

const MAX_TOOL_RESULT_LENGTH = 4000;

type OpenAIMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type OpenAITool = OpenAI.Chat.Completions.ChatCompletionTool;

interface QueryEngineOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  maxTurns?: number;
  preferences?: WritingPreferences;
  fingerprint?: StyleFingerprint | null;
  userContextWindow?: number;
}

export class QueryEngine {
  private toolRegistry: ToolRegistry;
  private options: Required<QueryEngineOptions>;

  constructor(
    toolRegistry: ToolRegistry,
    options: QueryEngineOptions = {}
  ) {
    this.toolRegistry = toolRegistry;
    this.options = {
      model: options.model ?? DEFAULT_MODEL,
      temperature: options.temperature ?? DEFAULT_TEMPERATURE,
      maxTokens: options.maxTokens ?? DEFAULT_MAX_TOKENS,
      maxTurns: options.maxTurns ?? MAX_CHAT_ROUNDS,
      preferences: options.preferences ?? ({} as WritingPreferences),
      fingerprint: options.fingerprint ?? null,
      userContextWindow: options.userContextWindow ?? 0,
    };
  }

  async *query(
    userMessage: string,
    context: AgentContext,
    chatHistory: Message[] = []
  ): AsyncGenerator<StreamEvent> {
    const tools = this.getAvailableTools(context.mode);

    const messages: OpenAIMessage[] = buildTieredContext({
      mode: context.mode,
      currentChapter: this.findCurrentChapter(context),
      chapters: context.chapters,
      volumes: context.volumes,
      currentChapterId: context.chapterId,
      searchResults: null,
      chatHistory,
      tools,
      preferences: this.options.preferences,
      fingerprint: this.options.fingerprint,
      modelName: this.options.model,
      userContextWindow: this.options.userContextWindow > 0 ? this.options.userContextWindow : undefined,
    });

    messages.push({
      role: 'user',
      content: userMessage,
    });

    const openaiTools: OpenAITool[] = tools.map((t) => toolToOpenAITool(t));

    let turnCount = 0;

    while (turnCount < this.options.maxTurns) {
      if (context.abortController.signal.aborted) {
        yield {
          type: 'error',
          data: { message: i18n.t('errors.taskAborted'), code: 'ABORTED' },
        };
        return;
      }

      turnCount++;

      // Token 预算检查：超出时自动压缩对话历史
      const systemMsgs = messages.filter((m) => m.role === 'system');
      const nonSystemMsgs = messages.filter((m) => m.role !== 'system');
      const budget = calculateHistoryBudget(
        this.options.model,
        systemMsgs,
        this.options.userContextWindow > 0 ? this.options.userContextWindow : undefined
      );
      const historyTokens = estimateMessageTokens(
        nonSystemMsgs.map((m) => ({
          role: m.role,
          content: typeof m.content === 'string' ? m.content : '',
        }))
      );

      if (historyTokens > budget.availableForHistory) {
        const beforeTokens = historyTokens;
        const compacted = compactChatHistoryByTokens(
          this.messagesToHistory(nonSystemMsgs),
          budget.availableForHistory
        );
        const compactedMessages = this.historyToMessages(compacted);
        const afterTokens = estimateMessageTokens(
          compactedMessages.map((m) => ({
            role: m.role,
            content: typeof m.content === 'string' ? m.content : '',
          }))
        );
        messages.length = 0;
        messages.push(...systemMsgs);
        messages.push(...compactedMessages);
        yield {
          type: 'compact',
          data: { before: beforeTokens, after: afterTokens },
        };
      }

      let assistantContent = '';
      const collectedToolCalls: ToolCall[] = [];

      const stream = streamChat(
        messages,
        openaiTools.length > 0 ? openaiTools : undefined,
        {
          model: this.options.model,
          temperature: this.options.temperature,
          maxTokens: this.options.maxTokens,
          signal: context.abortController.signal,
        }
      );

      try {
        for await (const event of stream) {
          if (context.abortController.signal.aborted) {
            yield {
              type: 'error',
              data: { message: i18n.t('errors.taskAborted'), code: 'ABORTED' },
            };
            return;
          }

          switch (event.type) {
            case 'text_delta': {
              const text = event.data as string;
              assistantContent += text;
              yield {
                type: 'text_delta',
                data: text,
              };
              break;
            }

            case 'tool_call': {
              const tc = event.data as ToolCall;
              collectedToolCalls.push(tc);
              yield {
                type: 'tool_call',
                data: tc,
              };
              break;
            }

            case 'done': {
              yield {
                type: 'done',
                data: event.data,
              };
              break;
            }

            case 'error': {
              yield event;
              return;
            }
          }
        }
      } catch (err) {
        if (isAbortError(err)) {
          yield {
            type: 'error',
            data: { message: i18n.t('errors.taskAborted'), code: 'ABORTED' },
          };
          return;
        }

        yield {
          type: 'error',
          data: {
            message: err instanceof Error ? err.message : String(err),
            code: 'QUERY_ERROR',
          },
        };
        return;
      }

      if (context.abortController.signal.aborted) {
        return;
      }

      if (collectedToolCalls.length === 0) {
        return;
      }

      const assistantToolCalls = collectedToolCalls.map((tc) => ({
        id: tc.id,
        type: 'function' as const,
        function: {
          name: tc.name,
          arguments: JSON.stringify(tc.arguments),
        },
      }));

      messages.push({
        role: 'assistant',
        content: assistantContent || null,
        tool_calls: assistantToolCalls,
      });

      const toolResults = await this.executeTools(
        collectedToolCalls,
        context
      );

      for (const tc of collectedToolCalls) {
        yield {
          type: 'tool_result',
          data: {
            ...tc,
            status: tc.result ? 'done' : 'error',
            result: tc.result,
          },
        };
      }

      for (const result of toolResults) {
        messages.push({
          role: 'tool',
          tool_call_id: result.id,
          content: truncateResult(result.result ?? result.error ?? ''),
        });
      }
    }

    if (turnCount >= this.options.maxTurns) {
      yield {
        type: 'error',
        data: {
          message: i18n.t('errors.maxTurnsReached', { maxTurns: this.options.maxTurns }),
          code: 'MAX_TURNS_REACHED',
        },
      };
    }
  }

  private getAvailableTools(mode: AgentContext['mode']): NovelTool[] {
    const allowedNames = getToolsForMode(mode);
    const tools: NovelTool[] = [];
    for (const name of allowedNames) {
      const entry = this.toolRegistry.get(name);
      if (entry) {
        tools.push(entry.tool);
      }
    }

    return tools;
  }

  private findCurrentChapter(context: AgentContext): Chapter | null {
    if (context.chapterId == null) {
      return null;
    }
    return (
      context.chapters.find((ch) => ch.id === context.chapterId) ?? null
    );
  }

  private async executeTools(
    toolCalls: ToolCall[],
    context: AgentContext
  ): Promise<Array<{ id: string; result?: string; error?: string }>> {
    if (toolCalls.length === 0) {
      return [];
    }

    const concurrencySafe: Array<{
      toolCall: ToolCall;
      entry: ToolRegistryEntry;
    }> = [];
    const sequential: Array<{
      toolCall: ToolCall;
      entry: ToolRegistryEntry;
    }> = [];
    const results: Array<{ id: string; result?: string; error?: string }> = [];

    for (const tc of toolCalls) {
      const entry = this.toolRegistry.get(tc.name);
      if (!entry) {
        tc.status = 'error';
        tc.result = i18n.t('errors.unknownTool', { name: tc.name });
        // 未知工具仍需返回一条 result，否则 OpenAI API 会因缺少 tool_call_id 报 400
        results.push({
          id: tc.id,
          error: i18n.t('errors.unknownTool', { name: tc.name }),
        });
        continue;
      }

      if (entry.tool.isConcurrencySafe()) {
        concurrencySafe.push({ toolCall: tc, entry });
      } else {
        sequential.push({ toolCall: tc, entry });
      }
    }

    if (concurrencySafe.length > 0) {
      const parallelResults = await Promise.allSettled(
        concurrencySafe.map(({ toolCall, entry }) =>
          this.executeSingleTool(toolCall, entry, context)
        )
      );

      for (const pr of parallelResults) {
        if (pr.status === 'fulfilled') {
          results.push(pr.value);
        } else {
          results.push({
            id: '',
            error: pr.reason instanceof Error ? pr.reason.message : String(pr.reason),
          });
        }
      }
    }

    for (const { toolCall, entry } of sequential) {
      const result = await this.executeSingleTool(toolCall, entry, context);
      results.push(result);
    }

    return results;
  }

  private async executeSingleTool(
    toolCall: ToolCall,
    entry: ToolRegistryEntry,
    context: AgentContext
  ): Promise<{ id: string; result?: string; error?: string }> {
    try {
      if (context.abortController.signal.aborted) {
        return {
          id: toolCall.id,
          error: i18n.t('errors.taskAborted'),
        };
      }

      if (entry.tool.checkPermissions) {
        const permResult = await entry.tool.checkPermissions(
          toolCall.arguments,
          context
        );

        if (permResult.behavior === 'deny') {
          toolCall.status = 'error';
          toolCall.result = permResult.message ?? i18n.t('errors.permissionDenied');
          return {
            id: toolCall.id,
            error: permResult.message ?? i18n.t('errors.permissionDenied'),
          };
        }

        if (permResult.updatedInput) {
          toolCall.arguments = permResult.updatedInput as Record<
            string,
            unknown
          >;
        }
      }

      const result = await entry.tool.call(toolCall.arguments, context);

      toolCall.status = result.error ? 'error' : 'done';

      const resultText = result.data != null
        ? typeof result.data === 'string'
          ? result.data
          : JSON.stringify(result.data, null, 2)
        : '';

      toolCall.result = result.error
        ? `${result.error}${resultText ? '\n' + resultText : ''}`
        : resultText;

      return {
        id: toolCall.id,
        result: toolCall.result,
        error: result.error,
      };
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : String(err);

      toolCall.status = 'error';
      toolCall.result = errorMessage;

      return {
        id: toolCall.id,
        error: errorMessage,
      };
    }
  }

  private messagesToHistory(
    messages: OpenAIMessage[]
  ): Message[] {
    const result: Message[] = [];

    for (const m of messages) {
      if (m.role === 'user') {
        result.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          role: 'user',
          content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
          timestamp: Date.now(),
        });
      } else if (m.role === 'assistant') {
        const msgContent: string =
          typeof m.content === 'string'
            ? m.content
            : m.content === null
              ? ''
              : JSON.stringify(m.content);

        result.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          role: 'assistant',
          content: msgContent,
          toolCalls: m.tool_calls?.map((tc) => ({
            id: tc.id,
            name: tc.function.name,
            arguments: parseArguments(tc.function.arguments),
            status: 'done' as const,
          })),
          timestamp: Date.now(),
        });
      }
    }

    return result;
  }

  private historyToMessages(
    history: Message[]
  ): OpenAIMessage[] {
    const result: OpenAIMessage[] = [];

    for (const m of history) {
      if (m.role === 'system') {
        result.push({ role: 'system', content: m.content });
      } else if (m.role === 'user') {
        result.push({ role: 'user', content: m.content });
      } else if (m.role === 'assistant') {
        result.push({
          role: 'assistant',
          content: m.content || null,
        });
      }
    }

    return result;
  }
}

function truncateResult(text: string): string {
  if (text.length <= MAX_TOOL_RESULT_LENGTH) {
    return text;
  }
  return text.slice(0, MAX_TOOL_RESULT_LENGTH) + i18n.t('errors.resultTruncated');
}

function parseArguments(args: string): Record<string, unknown> {
  try {
    return JSON.parse(args);
  } catch {
    return {};
  }
}
