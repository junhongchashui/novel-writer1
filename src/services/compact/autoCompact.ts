import type { Message, ToolCall } from '../../types/message';
import { MAX_CHAT_ROUNDS } from '../../consts/product';
import { estimateMessageTokens } from '../../utils/tokenCount';
import i18n from '../../i18n';

const COMPACT_THRESHOLD = MAX_CHAT_ROUNDS * 2;

export interface CompactSummaryEntry {
  userRequests: string[];
  keyDecisions: string[];
  factsDiscovered: string[];
  writingContext: string;
}

export function compactChatHistory(messages: Message[]): Message[] {
  if (messages.length <= COMPACT_THRESHOLD) {
    return messages;
  }

  const keepCount = messages.length - MAX_CHAT_ROUNDS;
  const oldMessages = messages.slice(0, keepCount);
  const recentMessages = messages.slice(keepCount);

  const summaryMessage = generateSummary(oldMessages);

  return [summaryMessage, ...recentMessages];
}

/**
 * 基于 token 预算压缩对话历史。
 * 当总 token 超出预算时，保留最近 30% 预算的消息，其余压缩为摘要。
 */
export function compactChatHistoryByTokens(
  messages: Message[],
  budget: number
): Message[] {
  if (messages.length === 0) return messages;

  const currentTokens = estimateMessageTokens(
    messages.map((m) => ({ role: m.role, content: m.content }))
  );

  if (currentTokens <= budget) {
    return messages;
  }

  const recentBudget = Math.max(1, Math.floor(budget * 0.3));
  const recentMessages: Message[] = [];
  let recentTokens = 0;

  const reversed = [...messages].reverse();
  for (const msg of reversed) {
    const msgTokens = estimateMessageTokens([
      { role: msg.role, content: msg.content },
    ]);
    if (recentTokens + msgTokens > recentBudget) break;
    recentMessages.unshift(msg);
    recentTokens += msgTokens;
  }

  if (recentMessages.length === 0) {
    return messages;
  }

  const oldMessages = messages.slice(0, messages.length - recentMessages.length);
  if (oldMessages.length === 0) {
    return recentMessages;
  }

  const summaryMessage = generateSummary(oldMessages);
  return [summaryMessage, ...recentMessages];
}

function generateSummary(messages: Message[]): Message {
  const summary = extractSummary(messages);

  const lines: string[] = [
    i18n.t('compact.summaryTitle'),
    '',
  ];

  if (summary.userRequests.length > 0) {
    lines.push(i18n.t('compact.userRequests'));
    for (const req of summary.userRequests) {
      lines.push(`  - ${req}`);
    }
    lines.push('');
  }

  if (summary.keyDecisions.length > 0) {
    lines.push(i18n.t('compact.keyDecisions'));
    for (const decision of summary.keyDecisions) {
      lines.push(`  - ${decision}`);
    }
    lines.push('');
  }

  if (summary.factsDiscovered.length > 0) {
    lines.push(i18n.t('compact.factsDiscovered'));
    for (const fact of summary.factsDiscovered) {
      lines.push(`  - ${fact}`);
    }
    lines.push('');
  }

  if (summary.writingContext) {
    lines.push(i18n.t('compact.writingContext', { context: summary.writingContext }));
  }

  return {
    id: `summary-${Date.now()}`,
    role: 'system',
    content: lines.join('\n'),
    timestamp: Date.now(),
  };
}

function extractSummary(messages: Message[]): CompactSummaryEntry {
  const userRequests: string[] = [];
  const keyDecisions: string[] = [];
  const factsDiscovered: string[] = [];

  for (const msg of messages) {
    if (msg.role === 'user') {
      const truncated = truncateSummaryLine(msg.content, 100);
      userRequests.push(truncated);
    }

    if (msg.role === 'assistant') {
      const lines = msg.content.split('\n');
      for (const line of lines) {
        if (isDecisionLine(line)) {
          keyDecisions.push(truncateSummaryLine(line, 100));
        }
        if (isFactLine(line)) {
          factsDiscovered.push(truncateSummaryLine(line, 100));
        }
      }
    }

    if (msg.toolCalls) {
      for (const tc of msg.toolCalls) {
        if (tc.name === 'write' || tc.name === 'edit' || tc.name === 'outline') {
          keyDecisions.push(
            i18n.t('compact.usedToolToModify', { name: tc.name })
          );
        }
        if (tc.name === 'search' || tc.name === 'read' || tc.name === 'suggest') {
          factsDiscovered.push(
            i18n.t('compact.usedToolToFetch', { name: tc.name })
          );
        }
      }
    }
  }

  const lastAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  const writingContext = lastAssistantMsg
    ? truncateSummaryLine(lastAssistantMsg.content, 150)
    : '';

  return {
    userRequests: deduplicate(userRequests).slice(0, 10),
    keyDecisions: deduplicate(keyDecisions).slice(0, 10),
    factsDiscovered: deduplicate(factsDiscovered).slice(0, 10),
    writingContext,
  };
}

function isDecisionLine(line: string): boolean {
  const decisionKeywords = [
    '决定',
    '确定',
    '选择',
    '采用',
    '设定',
    '修改',
    '调整',
    '改为',
    '将',
    '需要',
  ];

  return decisionKeywords.some((kw) => line.includes(kw));
}

function isFactLine(line: string): boolean {
  const factKeywords = [
    '设定',
    '角色',
    '世界观',
    '情节',
    '大纲',
    '卷',
    '章节',
    '主角',
    '关系',
    '背景',
    '时间线',
  ];

  return factKeywords.some((kw) => line.includes(kw));
}

function truncateSummaryLine(text: string, maxLen: number): string {
  const cleaned = text.replace(/\n/g, ' ').trim();
  if (cleaned.length <= maxLen) {
    return cleaned;
  }
  return cleaned.slice(0, maxLen) + '...';
}

function deduplicate(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items) {
    if (!seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }

  return result;
}
