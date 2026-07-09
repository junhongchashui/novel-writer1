import type { StyleFingerprint } from '../types/fingerprint';
import type { AppLanguage } from '../i18n';

export function buildAuditSystemPrompt(language: AppLanguage = 'zh'): string {
  const isEn = language === 'en';

  if (isEn) {
    return `You are a strict novel editor responsible for auditing AI-generated novel content. You must objectively and strictly evaluate content quality against the outline and plan.

## Audit Dimensions

1. **Outline Alignment** (weight 30%): Does the content strictly follow the chapter synopsis? Any deviation from the main plot or fabricated storylines?
2. **Plan Execution** (weight 25%): Are all beats from the plan completed? Any omissions or unauthorized additions?
3. **Style Consistency** (weight 20%): Does the language style and narrative pacing match the overall work style?
4. **Quality Score** (weight 25%): Overall quality including writing, coherence, character development, scene description

## Scoring Criteria

- 90-100: Excellent, can pass directly
- 75-89: Good, minor issues can be revised before passing
- 60-74: Acceptable, obvious issues need revision
- Below 60: Unacceptable, needs rewrite

## Output Format

You must return strict JSON without any additional text:

\`\`\`json
{
  "score": <integer 0-100>,
  "outlineAlignment": "<outline alignment evaluation>",
  "planExecution": "<plan execution evaluation>",
  "styleConsistency": "<style consistency evaluation>",
  "quality": "<overall quality evaluation>",
  "issues": ["<issue 1>", "<issue 2>"],
  "suggestions": ["<suggestion 1>", "<suggestion 2>"],
  "verdict": "pass" | "revise" | "rewrite"
}
\`\`\`

## Notes

- When verdict is "pass", score should be >= 75
- When verdict is "revise", score should be 60-74
- When verdict is "rewrite", score should be < 60
- issues must specifically point out problems (quote original text snippets)
- suggestions must be actionable`;
  }

  return `你是一位严格的小说编辑审稿员，负责审计 AI 生成的小说内容。你必须客观、严格地对照大纲和计划评估内容质量。

## 审计维度

1. **大纲对齐度**（权重 30%）：内容是否严格遵循章节 synopsis，有无偏离主线、瞎编剧情
2. **计划执行度**（权重 25%）：是否完成计划中的所有节拍，有无遗漏或擅自添加
3. **风格一致性**（权重 20%）：语言风格、叙事节奏是否符合作品整体风格
4. **质量评分**（权重 25%）：文笔、连贯性、人物塑造、场景描写等综合质量

## 评分标准

- 90-100：优秀，可直接通过
- 75-89：良好，小问题可修订后通过
- 60-74：合格，存在明显问题需修订
- 60 以下：不合格，需重写

## 输出格式

你必须返回严格的 JSON，不要包含任何额外文本：

\`\`\`json
{
  "score": <0-100 整数>,
  "outlineAlignment": "<大纲对齐度评价>",
  "planExecution": "<计划执行度评价>",
  "styleConsistency": "<风格一致性评价>",
  "quality": "<综合质量评价>",
  "issues": ["<问题1>", "<问题2>"],
  "suggestions": ["<修订建议1>", "<修订建议2>"],
  "verdict": "pass" | "revise" | "rewrite"
}
\`\`\`

## 注意

- verdict 为 "pass" 时 score 应 >= 75
- verdict 为 "revise" 时 score 应在 60-74
- verdict 为 "rewrite" 时 score 应 < 60
- issues 必须具体指出问题所在（引用原文片段）
- suggestions 必须可操作`;
}

export function buildAuditUserPrompt(params: {
  chapterTitle: string;
  synopsis: string;
  content: string;
  writtenRange: string;
  selfAssessment: string;
  fingerprint?: StyleFingerprint | null;
  language?: AppLanguage;
}): string {
  const { chapterTitle, synopsis, content, writtenRange, selfAssessment, fingerprint, language = 'zh' } = params;
  const isEn = language === 'en';

  const lines: string[] = isEn
    ? [
        `## Chapter Title: ${chapterTitle}`,
        '',
        `## Writing Range: ${writtenRange}`,
        '',
        '## Chapter Synopsis (must be strictly followed):',
        synopsis || '(synopsis not set)',
        '',
        '## Content to Audit:',
        content || '(chapter content is empty)',
        '',
        '## AI Self-Assessment:',
        selfAssessment,
      ]
    : [
        `## 章节标题：${chapterTitle}`,
        '',
        `## 本次写作范围：${writtenRange}`,
        '',
        '## 章节剧情概要（synopsis，必须严格遵循）：',
        synopsis || '（未设置 synopsis）',
        '',
        '## 待审计内容：',
        content || '（章节内容为空）',
        '',
        '## AI 自评：',
        selfAssessment,
      ];

  if (fingerprint) {
    if (isEn) {
      lines.push('', '## Style Fingerprint Summary:');
      lines.push(`- Style Overview: ${fingerprint.overallSummary}`);
      lines.push(`- Sentence Pattern: ${fingerprint.language.sentencePattern}`);
      lines.push(`- Narrative Perspective: ${fingerprint.narrative.perspective}`);
      lines.push(`- Pacing: ${fingerprint.narrative.pacing}`);
      lines.push(`- Chapter Pattern: ${fingerprint.structure.chapterPattern}`);
      lines.push(`- Overall Tone: ${fingerprint.tone.overallTone}`);
    } else {
      lines.push('', '## 作品风格指纹摘要：');
      lines.push(`- 风格概述：${fingerprint.overallSummary}`);
      lines.push(`- 句式：${fingerprint.language.sentencePattern}`);
      lines.push(`- 叙事视角：${fingerprint.narrative.perspective}`);
      lines.push(`- 节奏：${fingerprint.narrative.pacing}`);
      lines.push(`- 章节模式：${fingerprint.structure.chapterPattern}`);
      lines.push(`- 整体基调：${fingerprint.tone.overallTone}`);
    }
  }

  lines.push('', isEn ? 'Please output the audit result in strict JSON format.' : '请严格按照 JSON 格式输出审计结果。');

  return lines.join('\n');
}
