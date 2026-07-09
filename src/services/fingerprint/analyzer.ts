import { getActiveClient } from '../api/client';
import { DEFAULT_MODEL } from '../../consts/product';
import {
  buildFingerprintAnalysisSystemPrompt,
  buildFingerprintAnalysisUserPrompt,
} from '../../consts/fingerprintPrompts';
import { sampleText, estimateWordCount, extractSampleExcerpt } from './textSampler';
import type { StyleFingerprint, FingerprintProgressEvent } from '../../types/fingerprint';

const ANALYSIS_TEMPERATURE = 0.3;
const ANALYSIS_MAX_TOKENS = 4096;

/**
 * 解析 AI 返回的 JSON，容错处理：
 * 1. 直接 JSON.parse
 * 2. 提取 ```json ... ``` 代码块
 * 3. 提取第一个 { ... } 块
 */
function parseFingerprintResponse(raw: string): StyleFingerprint {
  const trimmed = raw.trim();

  try {
    return JSON.parse(trimmed) as StyleFingerprint;
  } catch {
    // 继续尝试其他方式
  }

  const jsonBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    try {
      return JSON.parse(jsonBlockMatch[1].trim()) as StyleFingerprint;
    } catch {
      // 继续尝试
    }
  }

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const jsonStr = trimmed.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(jsonStr) as StyleFingerprint;
    } catch {
      // 解析失败
    }
  }

  throw new Error('无法解析 AI 返回的风格指纹 JSON');
}

/**
 * 校验指纹数据完整性，补全缺失字段。
 */
function normalizeFingerprint(fp: Partial<StyleFingerprint>): StyleFingerprint {
  const ensureArray = (arr: unknown): string[] =>
    Array.isArray(arr) && arr.length > 0 ? arr.map(String) : ['无'];
  const ensureStr = (s: unknown, fallback = '未识别'): string =>
    typeof s === 'string' && s.trim() ? s.trim() : fallback;

  return {
    language: {
      sentencePattern: ensureStr(fp.language?.sentencePattern),
      averageSentenceLength: ensureStr(fp.language?.averageSentenceLength),
      vocabularyLevel: ensureStr(fp.language?.vocabularyLevel),
      rhetoricDevices: ensureArray(fp.language?.rhetoricDevices),
      distinctiveWords: ensureArray(fp.language?.distinctiveWords),
      punctuationHabits: ensureStr(fp.language?.punctuationHabits),
    },
    narrative: {
      perspective: ensureStr(fp.narrative?.perspective),
      pacing: ensureStr(fp.narrative?.pacing),
      sceneTransition: ensureStr(fp.narrative?.sceneTransition),
      dialogueStyle: ensureStr(fp.narrative?.dialogueStyle),
      descriptionStyle: ensureStr(fp.narrative?.descriptionStyle),
    },
    structure: {
      chapterPattern: ensureStr(fp.structure?.chapterPattern),
      plotDensity: ensureStr(fp.structure?.plotDensity),
      cliffhangerUsage: ensureStr(fp.structure?.cliffhangerUsage),
      foreshadowingStyle: ensureStr(fp.structure?.foreshadowingStyle),
    },
    tone: {
      overallTone: ensureStr(fp.tone?.overallTone),
      humorStyle: ensureStr(fp.tone?.humorStyle),
      emotionalExpression: ensureStr(fp.tone?.emotionalExpression),
      atmosphereBuilding: ensureStr(fp.tone?.atmosphereBuilding),
    },
    signatures: {
      catchphrases: ensureArray(fp.signatures?.catchphrases),
      characterSpeechPatterns: ensureStr(fp.signatures?.characterSpeechPatterns),
      openingStyle: ensureStr(fp.signatures?.openingStyle),
      endingStyle: ensureStr(fp.signatures?.endingStyle),
      metaphors: ensureArray(fp.signatures?.metaphors),
    },
    overallSummary: ensureStr(fp.overallSummary),
    writingTips: ensureArray(fp.writingTips),
  };
}

export interface AnalyzeResult {
  fingerprint: StyleFingerprint;
  sampleExcerpt: string;
  wordCount: number;
  summary: string;
}

/**
 * 调用 OpenAI 分析文本，生成风格指纹。
 * @param fileContent 完整小说文本
 * @param onProgress 进度回调
 * @param signal 可选的中止信号
 */
export async function generateFingerprint(
  fileContent: string,
  onProgress?: (event: FingerprintProgressEvent) => void,
  signal?: AbortSignal
): Promise<AnalyzeResult> {
  onProgress?.({ stage: 'reading', message: '正在取样文本...' });

  const sampled = sampleText(fileContent);
  const wordCount = estimateWordCount(fileContent);
  const sampleExcerpt = extractSampleExcerpt(fileContent);

  onProgress?.({ stage: 'analyzing', message: '正在调用 AI 分析风格...' });

  const client = await getActiveClient();

  const response = await client.chat.completions.create(
    {
      model: DEFAULT_MODEL,
      temperature: ANALYSIS_TEMPERATURE,
      max_tokens: ANALYSIS_MAX_TOKENS,
      messages: [
        { role: 'system', content: buildFingerprintAnalysisSystemPrompt() },
        { role: 'user', content: buildFingerprintAnalysisUserPrompt(sampled) },
      ],
    },
    { signal }
  );

  const rawContent = response.choices[0]?.message?.content || '';
  if (!rawContent) {
    throw new Error('AI 未返回有效内容');
  }

  const parsed = parseFingerprintResponse(rawContent);
  const fingerprint = normalizeFingerprint(parsed);

  onProgress?.({ stage: 'saving', message: '正在保存指纹...' });

  const result: AnalyzeResult = {
    fingerprint,
    sampleExcerpt,
    wordCount,
    summary: fingerprint.overallSummary,
  };

  onProgress?.({ stage: 'done', fingerprint });

  return result;
}
