import type OpenAI from 'openai';
import type { Chapter, Volume, WritingPreferences } from '../../types/global';
import type { AgentMode, NovelTool } from '../../types/tool';
import type { Message } from '../../types/message';
import type { SearchResult } from '../../types/project';
import type { StyleFingerprint } from '../../types/fingerprint';
import { estimateTokenCount } from '../../utils/tokenCount';
import { calculateHistoryBudget, selectHistoryByBudget } from './tokenBudget';
import { buildSystemPrompt, buildFingerprintSection } from '../../consts/prompts';
import { getToolsForMode, getModeSystemInstruction } from './modeManager';
import { zodToJsonSchema } from '../../utils/zodToJsonSchema';
import { MAX_CHAT_ROUNDS } from '../../consts/product';
import i18n from '../../i18n';
import { useSettingsStore } from '../../stores/settingsStore';

const ADJACENT_PREVIEW_CHARS = 200;

export interface TieredContextParams {
  mode: AgentMode;
  currentChapter: Chapter | null;
  chapters: Chapter[];
  volumes: Volume[];
  currentChapterId: number | null;
  searchResults: SearchResult[] | null;
  chatHistory: Message[];
  tools: NovelTool[];
  preferences?: WritingPreferences;
  fingerprint?: StyleFingerprint | null;
  modelName?: string;
  userContextWindow?: number;
}

type OpenAIMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type OpenAITool = OpenAI.Chat.Completions.ChatCompletionTool;

export function buildSystemContext(
  preferences: WritingPreferences,
  currentChapter: Chapter | null
): string {
  const language = useSettingsStore.getState().language;
  return buildSystemPrompt(preferences, undefined, language);
}

export function buildTieredContext(params: TieredContextParams): OpenAIMessage[] {
  const messages: OpenAIMessage[] = [];
  const {
    mode,
    currentChapter,
    chapters,
    volumes,
    currentChapterId,
    searchResults,
    chatHistory,
    tools,
    preferences,
    fingerprint,
    modelName,
    userContextWindow,
  } = params;

  const language = useSettingsStore.getState().language;
  const toolNames = getToolsForMode(mode);
  const toolsDescription = describeAvailableTools(tools, toolNames);
  const modeInstruction = getModeSystemInstruction(mode);

  const systemContent = [
    buildSystemPrompt(preferences, mode, language),
    '',
    modeInstruction,
    '',
    toolsDescription,
  ]
    .filter(Boolean)
    .join('\n\n');

  messages.push({
    role: 'system',
    content: systemContent,
  });

  // 注入完整目录结构，使 AI 能看到项目里有哪些卷、每卷有哪些章节，
  // 避免 AI 在创建章节时不知道该指定哪个 volumeId 而导致文件混乱。
  const outlineTree = buildOutlineTree(volumes, chapters);
  if (outlineTree) {
    messages.push({
      role: 'system',
      content: outlineTree,
    });
  }

  // 注入激活的风格指纹，作为独立 system 消息（与目录树注入模式一致）
  if (fingerprint) {
    messages.push({
      role: 'system',
      content: buildFingerprintSection(fingerprint, language),
    });
  }

  if (currentChapter && currentChapter.content) {
    const synopsisLine = currentChapter.synopsis
      ? i18n.t('context.chapterSynopsis', { synopsis: currentChapter.synopsis })
      : '';
    messages.push({
      role: 'system',
      content: `${i18n.t('context.currentChapter', { title: currentChapter.title })}\n\n${currentChapter.content}${synopsisLine}`,
    });
  }

  const adjacentChapters = getAdjacentChapters(chapters, currentChapterId);
  if (adjacentChapters.length > 0) {
    const adjacentText = adjacentChapters
      .map(
        (ch) =>
          `### ${ch.title}${ch.isPrevious ? i18n.t('context.previousChapter') : ch.isNext ? i18n.t('context.nextChapter') : ''}\n${truncateContent(ch.content, ADJACENT_PREVIEW_CHARS)}`
      )
      .join('\n\n');

    messages.push({
      role: 'system',
      content: `${i18n.t('context.adjacentChapters')}\n\n${adjacentText}`,
    });
  }

  if (searchResults && searchResults.length > 0) {
    messages.push({
      role: 'system',
      content: injectSearchResults(searchResults),
    });
  }

  const effectiveModel = modelName ?? '';
  const budget = calculateHistoryBudget(
    effectiveModel,
    messages.map((m) => ({ role: m.role, content: typeof m.content === 'string' ? m.content : '' })),
    userContextWindow && userContextWindow > 0 ? userContextWindow : undefined
  );
  const recentHistory = getRecentChatHistory(chatHistory, budget.availableForHistory);
  for (const msg of recentHistory) {
    if (msg.role === 'system') {
      messages.push({
        role: 'system',
        content: msg.content,
      });
    } else if (msg.role === 'user') {
      messages.push({
        role: 'user',
        content: msg.content,
      });
    } else if (msg.role === 'assistant') {
      messages.push({
        role: 'assistant',
        content: msg.content || null,
        ...(msg.toolCalls && msg.toolCalls.length > 0
          ? {
              tool_calls: msg.toolCalls.map((tc) => ({
                id: tc.id,
                type: 'function' as const,
                function: {
                  name: tc.name,
                  arguments: JSON.stringify(tc.arguments),
                },
              })),
            }
          : {}),
      });
      if (msg.toolCalls && msg.toolCalls.length > 0) {
        for (const tc of msg.toolCalls) {
          messages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: tc.result || '(no result)',
          });
        }
      }
    }
  }

  return messages;
}

export function injectSearchResults(results: SearchResult[]): string {
  if (results.length === 0) {
    return '';
  }

  const lines: string[] = [i18n.t('context.searchResults'), ''];

  for (const result of results) {
    lines.push(
      `- **${result.chapterTitle}** ${i18n.t('context.searchResultLine', { line: result.lineNumber })}: "${result.snippet}"`
    );
  }

  return lines.join('\n');
}

/**
 * 构建项目目录树文本，注入到 system prompt 中。
 * 让 AI 能看到完整卷/章节结构，创建章节时能正确指定 volumeId。
 */
function buildOutlineTree(volumes: Volume[], chapters: Chapter[]): string {
  const lines: string[] = [i18n.t('context.outlineStructure'), ''];

  if (volumes.length === 0) {
    lines.push(i18n.t('context.noVolumes'));
    return lines.join('\n');
  }

  const sortedVolumes = [...volumes].sort((a, b) => a.sort_order - b.sort_order);
  for (const vol of sortedVolumes) {
    lines.push(i18n.t('context.volumeLabel', { id: vol.id, title: vol.title }));
    const volChapters = chapters
      .filter((c) => c.volume_id === vol.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    if (volChapters.length === 0) {
      lines.push(i18n.t('context.noChapters'));
    } else {
      for (const ch of volChapters) {
        const synopsisText = ch.synopsis ? ` — ${ch.synopsis}` : '';
        lines.push(`${i18n.t('context.chapterLabel', { id: ch.id, title: ch.title, sortOrder: ch.sort_order })}${synopsisText}`);
      }
    }
  }

  lines.push('');
  lines.push(i18n.t('context.specifyVolumeId'));
  return lines.join('\n');
}

export function truncateMessages(
  messages: Message[],
  maxTokens: number
): Message[] {
  if (messages.length === 0) {
    return [];
  }

  const result: Message[] = [];
  let totalTokens = 0;

  const reversed = [...messages].reverse();

  for (const msg of reversed) {
    const msgTokens = estimateTokenCount(msg.content);
    if (totalTokens + msgTokens > maxTokens) {
      break;
    }
    result.unshift(msg);
    totalTokens += msgTokens;
  }

  return result;
}

export function toolToOpenAITool(tool: NovelTool): OpenAITool {
  return {
    type: 'function' as const,
    function: {
      name: tool.name,
      description: tool.description(),
      parameters: zodToJsonSchema(tool.inputSchema) as Record<string, unknown>,
    },
  };
}

function describeAvailableTools(
  tools: NovelTool[],
  allowedToolNames: string[]
): string {
  const allowed = tools.filter((t) => allowedToolNames.includes(t.name));

  if (allowed.length === 0) {
    return '';
  }

  const lines: string[] = [i18n.t('context.availableTools'), ''];

  for (const tool of allowed) {
    lines.push(`- **${tool.name}**: ${tool.description()}`);
  }

  return lines.join('\n');
}

function getAdjacentChapters(
  chapters: Chapter[],
  currentChapterId: number | null
): Array<{
  title: string;
  content: string;
  isPrevious: boolean;
  isNext: boolean;
}> {
  if (currentChapterId == null || chapters.length === 0) {
    return [];
  }

  const sorted = [...chapters].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  const currentIndex = sorted.findIndex((ch) => ch.id === currentChapterId);
  if (currentIndex === -1) {
    return [];
  }

  const result: Array<{
    title: string;
    content: string;
    isPrevious: boolean;
    isNext: boolean;
  }> = [];

  if (currentIndex > 0) {
    const prev = sorted[currentIndex - 1];
    result.push({
      title: prev.title,
      content: prev.content,
      isPrevious: true,
      isNext: false,
    });
  }

  if (currentIndex < sorted.length - 1) {
    const next = sorted[currentIndex + 1];
    result.push({
      title: next.title,
      content: next.content,
      isPrevious: false,
      isNext: true,
    });
  }

  return result;
}

function getRecentChatHistory(messages: Message[], budget?: number): Message[] {
  if (messages.length === 0) {
    return [];
  }

  if (budget != null && budget > 0) {
    return selectHistoryByBudget(messages, budget);
  }

  const maxMessages = MAX_CHAT_ROUNDS * 2;
  if (messages.length <= maxMessages) {
    return messages;
  }

  return messages.slice(messages.length - maxMessages);
}

function truncateContent(content: string, maxChars: number): string {
  if (content.length <= maxChars) {
    return content;
  }
  return content.slice(0, maxChars) + '...';
}
