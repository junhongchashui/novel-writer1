import type OpenAI from 'openai';
import type { StreamEvent } from '../../types/message';
import { getActiveClient, createAbortSignal, clearClientCache } from './client';
import { withRetry } from './retry';
import { isAbortError, isTimeoutError, handleApiError } from '../../utils/errors';
import { DEFAULT_MODEL, DEFAULT_MAX_TOKENS, DEFAULT_TEMPERATURE, MAX_RETRIES } from '../../consts/product';
import i18n from '../../i18n';

interface StreamOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

interface AccumulatedToolCall {
  id: string;
  name: string;
  arguments: string;
}

export async function* streamChat(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  tools: OpenAI.Chat.Completions.ChatCompletionTool[] | undefined,
  options: StreamOptions = {}
): AsyncGenerator<StreamEvent> {
  const model = options.model ?? DEFAULT_MODEL;
  const temperature = options.temperature ?? DEFAULT_TEMPERATURE;
  const maxTokens = options.maxTokens ?? DEFAULT_MAX_TOKENS;

  const { signal, clearTimeout: clearTimeoutFn } = createAbortSignal(options.signal);

  try {
    const client = await getActiveClient();

    const tryStream = async () => {
      const stream = await client.chat.completions.create(
        {
          model,
          messages,
          stream: true,
          temperature,
          max_tokens: maxTokens,
          ...(tools && tools.length > 0 ? { tools, tool_choice: 'auto' as const } : {}),
        },
        {
          signal,
        }
      );
      return stream;
    };

    const stream = await withRetry(tryStream, {
      maxRetries: MAX_RETRIES,
      delayMs: 1000,
    });

    const toolCallsByIndex = new Map<number, AccumulatedToolCall>();
    let finishReason: string | null = null;
    let usageInfo: { inputTokens: number; outputTokens: number } | undefined;

    for await (const chunk of stream) {
      if (signal.aborted) {
        break;
      }

      const choice = chunk.choices?.[0];

      if (choice?.finish_reason) {
        finishReason = choice.finish_reason;
      }

      if (chunk.usage) {
        usageInfo = {
          inputTokens: chunk.usage.prompt_tokens ?? 0,
          outputTokens: chunk.usage.completion_tokens ?? 0,
        };
      }

      const delta = choice?.delta;
      if (!delta) {
        continue;
      }

      if (delta.content) {
        yield {
          type: 'text_delta',
          data: delta.content,
        };
      }

      if (delta.tool_calls) {
        for (const tc of delta.tool_calls) {
          const existing = toolCallsByIndex.get(tc.index) ?? {
            id: '',
            name: '',
            arguments: '',
          };

          if (tc.id) {
            existing.id = tc.id;
          }
          if (tc.function?.name) {
            existing.name += tc.function.name;
          }
          if (tc.function?.arguments) {
            existing.arguments += tc.function.arguments;
          }

          toolCallsByIndex.set(tc.index, existing);
        }
      }
    }

    for (const [, tc] of toolCallsByIndex) {
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(tc.arguments);
      } catch {
        args = {};
      }

      yield {
        type: 'tool_call',
        data: {
          id: tc.id,
          name: tc.name,
          arguments: args,
          status: 'pending',
        },
      };
    }

    yield {
      type: 'done',
      data: {
        finishReason: finishReason ?? 'stop',
        usage: usageInfo,
      },
    };

    // 输出达到 max_tokens 被截断时，追加提示
    if (finishReason === 'length') {
      yield {
        type: 'text_delta',
        data: i18n.t('errors.outputTruncated'),
      };
    }
  } catch (err: unknown) {
    // 优先检测超时（signal 因超时被 abort）
    if (signal.aborted) {
      const reason = (signal as unknown as { reason?: unknown }).reason;
      if (isTimeoutError({ reason }) || (reason instanceof DOMException && reason.name === 'TimeoutError')) {
        yield {
          type: 'error',
          data: { message: i18n.t('errors.timeout'), code: 'TIMEOUT' },
        };
        return;
      }
    }

    if (isTimeoutError(err)) {
      yield {
        type: 'error',
        data: { message: i18n.t('errors.timeout'), code: 'TIMEOUT' },
      };
      return;
    }

    if (isAbortError(err)) {
      // 用户主动中止
      yield {
        type: 'error',
        data: { message: i18n.t('errors.aborted'), code: 'ABORTED' },
      };
      return;
    }

    // 使用 handleApiError 获取友好错误文案
    const { message: friendlyMessage } = handleApiError(err);
    const rawMessage = err instanceof Error ? err.message : String(err);

    // 401/403 认证失败时清理客户端缓存，下次重新创建
    const errStatus = (err as { status?: number }).status;
    if (
      errStatus === 401 ||
      errStatus === 403 ||
      rawMessage.includes('authentication') ||
      rawMessage.includes('API key')
    ) {
      clearClientCache();
    }

    yield {
      type: 'error',
      data: {
        message: friendlyMessage,
        code: 'STREAM_ERROR',
      },
    };
  } finally {
    clearTimeoutFn();
  }
}
