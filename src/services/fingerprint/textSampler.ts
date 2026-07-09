const SAMPLE_CHUNK_SIZE = 5000;
const MIN_TOTAL_LENGTH = 3000;

/**
 * 从完整小说文本中取样代表性片段：开头 + 中段 + 结尾各 5000 字。
 * 总取样约 15000 字 ≈ 7500 tokens，控制在模型上下文限制内。
 */
export function sampleText(fullText: string): string {
  if (!fullText) return '';
  const text = fullText.trim();
  const totalLength = text.length;

  if (totalLength <= SAMPLE_CHUNK_SIZE * 3) {
    return text;
  }

  if (totalLength < MIN_TOTAL_LENGTH) {
    return text;
  }

  const beginning = text.slice(0, SAMPLE_CHUNK_SIZE);
  const middleStart = Math.floor((totalLength - SAMPLE_CHUNK_SIZE) / 2);
  const middle = text.slice(middleStart, middleStart + SAMPLE_CHUNK_SIZE);
  const ending = text.slice(totalLength - SAMPLE_CHUNK_SIZE);

  return [
    '【开篇片段】',
    beginning,
    '',
    '【中段片段】',
    middle,
    '',
    '【结尾片段】',
    ending,
  ].join('\n');
}

/**
 * 粗略估算字数（中文按字符计，英文按单词计）。
 */
export function estimateWordCount(text: string): number {
  if (!text) return 0;
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
  return chineseChars + englishWords;
}

/**
 * 截取样本摘要（用于数据库 sample_excerpt 字段，限制 1000 字）。
 */
export function extractSampleExcerpt(fullText: string): string {
  if (!fullText) return '';
  const trimmed = fullText.trim();
  if (trimmed.length <= 1000) return trimmed;
  return trimmed.slice(0, 1000) + '...';
}
