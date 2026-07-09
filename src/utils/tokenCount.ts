import { countChineseWords } from './format';

export function estimateTokenCount(text: string): number {
  if (!text) {
    return 0;
  }

  let estimatedTokens = 0;

  const chineseChars = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g) || []).length;
  estimatedTokens += chineseChars / 1.5;

  const englishAndNumberWords = (text.match(/[a-zA-Z0-9]+/g) || []).join(' ').length;

  const nonAlphaNumericSize = text
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g, '')
    .replace(/[a-zA-Z0-9\s]/g, '').length;

  estimatedTokens += englishAndNumberWords / 0.75;
  estimatedTokens += nonAlphaNumericSize / 2;

  return Math.ceil(estimatedTokens);
}

interface MessageLike {
  role?: string;
  content?: string | unknown;
}

export function estimateMessageTokens(messages: MessageLike[]): number {
  if (!messages || messages.length === 0) {
    return 0;
  }

  let totalTokens = 0;

  for (const msg of messages) {
    totalTokens += 4;

    if (msg.role) {
      totalTokens += estimateTokenCount(msg.role);
    }

    if (typeof msg.content === 'string') {
      totalTokens += estimateTokenCount(msg.content);
    } else if (Array.isArray(msg.content)) {
      for (const block of msg.content) {
        if (typeof block === 'string') {
          totalTokens += estimateTokenCount(block);
        } else if (block && typeof block === 'object' && 'text' in block) {
          totalTokens += estimateTokenCount(String(block.text));
        } else if (block) {
          totalTokens += estimateTokenCount(JSON.stringify(block));
        }
      }
    } else if (msg.content) {
      totalTokens += estimateTokenCount(JSON.stringify(msg.content));
    }
  }

  totalTokens += 2;

  return totalTokens;
}
