import { getModelContextInfo } from '../../consts/modelRegistry';
import { estimateMessageTokens } from '../../utils/tokenCount';
import type { Message } from '../../types/message';

interface MessageLike {
  role?: string;
  content?: string | unknown;
}

export interface TokenBudget {
  contextWindow: number;
  reservedOutput: number;
  systemPromptTokens: number;
  availableForHistory: number;
}

/**
 * 计算可用于对话历史的 token 预算。
 * 预算 = 上下文窗口 - 预留输出 - 系统提示 - 安全余量(10%)
 */
export function calculateHistoryBudget(
  modelName: string,
  systemMessages: MessageLike[],
  userContextWindow?: number
): TokenBudget {
  const info = getModelContextInfo(modelName);
  const contextWindow = userContextWindow ?? info.contextWindow;
  const reservedOutput = info.maxOutputTokens;

  const systemPromptTokens = estimateMessageTokens(
    systemMessages.map((m) => ({
      role: m.role ?? '',
      content: typeof m.content === 'string' ? m.content : '',
    }))
  );

  const safetyMargin = Math.floor(contextWindow * 0.1);
  const availableForHistory = contextWindow - reservedOutput - systemPromptTokens - safetyMargin;

  return {
    contextWindow,
    reservedOutput,
    systemPromptTokens,
    availableForHistory: Math.max(0, availableForHistory),
  };
}

/**
 * 按 token 预算从最近的消息向前截取，尽可能多保留。
 */
export function selectHistoryByBudget(
  messages: Message[],
  budget: number
): Message[] {
  if (messages.length === 0 || budget <= 0) return [];

  const result: Message[] = [];
  let totalTokens = 0;

  const reversed = [...messages].reverse();
  for (const msg of reversed) {
    const msgTokens = estimateMessageTokens([
      { role: msg.role, content: msg.content },
    ]);
    if (totalTokens + msgTokens > budget) break;
    result.unshift(msg);
    totalTokens += msgTokens;
  }

  return result;
}
