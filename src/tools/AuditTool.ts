import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, PermissionResult, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import { requestApproval } from '../services/agent/approvalManager';
import { getActiveClient } from '../services/api/client';
import { useSettingsStore } from '../stores/settingsStore';
import { useFingerprintStore } from '../stores/fingerprintStore';
import { DEFAULT_MODEL } from '../consts/product';
import { buildAuditSystemPrompt, buildAuditUserPrompt } from '../consts/auditPrompts';
import i18n from '../i18n';

interface AuditResult {
  score: number;
  issues: string[];
  suggestions: string[];
  verdict: 'pass' | 'revise' | 'rewrite';
}

interface AuditOutput {
  status: 'approved' | 'rejected';
  chapterId: number;
  score: number;
  verdict: string;
  issues: string[];
  message: string;
  feedback?: string;
}

const auditSchema = z.object({
  chapterId: z.number().int().positive().describe('被审计的章节 ID'),
  writtenRange: z.string().describe('本次写作的范围说明（如：全章 / 第1-3节拍）'),
  selfAssessment: z.string().describe('AI 自评：本段是否达成计划目标，有哪些亮点与不足'),
});

const AUDIT_TEMPERATURE = 0.2;
const AUDIT_MAX_TOKENS = 2048;
const MAX_CONTENT_CHARS = 8000;

function getActiveModel(): string {
  const s = useSettingsStore.getState();
  if (!s.activeProviderId) return '';
  const provider = s.providers.find((p) => p.id === s.activeProviderId);
  return provider?.defaultModel || '';
}

function parseAuditResponse(raw: string): AuditResult {
  const trimmed = raw.trim();

  const tryParse = (s: string): AuditResult | null => {
    try {
      const obj = JSON.parse(s) as Partial<AuditResult>;
      if (typeof obj.score === 'number') {
        return {
          score: Math.max(0, Math.min(100, Math.round(obj.score))),
          issues: Array.isArray(obj.issues) ? obj.issues.map(String) : [],
          suggestions: Array.isArray(obj.suggestions) ? obj.suggestions.map(String) : [],
          verdict: obj.verdict === 'pass' || obj.verdict === 'revise' || obj.verdict === 'rewrite'
            ? obj.verdict
            : (obj.score >= 75 ? 'pass' : obj.score >= 60 ? 'revise' : 'rewrite'),
        };
      }
    } catch {
      // 继续尝试
    }
    return null;
  };

  const direct = tryParse(trimmed);
  if (direct) return direct;

  const jsonBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    const r = tryParse(jsonBlockMatch[1].trim());
    if (r) return r;
  }

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const r = tryParse(trimmed.slice(firstBrace, lastBrace + 1));
    if (r) return r;
  }

  return {
    score: 50,
    issues: [i18n.t('tools.auditParseFailed')],
    suggestions: [],
    verdict: 'revise',
  };
}

async function runAudit(
  chapterTitle: string,
  synopsis: string,
  content: string,
  writtenRange: string,
  selfAssessment: string,
  signal: AbortSignal
): Promise<AuditResult> {
  const client = await getActiveClient();
  const model = getActiveModel() || DEFAULT_MODEL;
  const fingerprint = useFingerprintStore.getState().activeFingerprint?.fingerprint ?? null;

  const truncatedContent = content.length > MAX_CONTENT_CHARS
    ? content.slice(0, MAX_CONTENT_CHARS) + '\n\n' + i18n.t('tools.contentTruncated')
    : content;

  const language = useSettingsStore.getState().language;

  const response = await client.chat.completions.create(
    {
      model,
      temperature: AUDIT_TEMPERATURE,
      max_tokens: AUDIT_MAX_TOKENS,
      messages: [
        { role: 'system', content: buildAuditSystemPrompt(language) },
        {
          role: 'user',
          content: buildAuditUserPrompt({
            chapterTitle,
            synopsis,
            content: truncatedContent,
            writtenRange,
            selfAssessment,
            fingerprint,
            language,
          }),
        },
      ],
    },
    { signal }
  );

  const rawContent = response.choices[0]?.message?.content || '';
  if (!rawContent) {
    throw new Error(i18n.t('tools.auditLlmNoContent'));
  }

  return parseAuditResponse(rawContent);
}

export const AuditTool = buildTool<z.infer<typeof auditSchema>, AuditOutput>({
  name: 'audit',
  aliases: ['audit_chapter', '审计'],
  inputSchema: auditSchema,
  description: () => i18n.t('tools.auditDesc'),
  isReadOnly: () => true,
  isEnabled: (context: AgentContext) => context.mode === 'sop',

  async checkPermissions(
    _input: z.infer<typeof auditSchema>,
    context: AgentContext
  ): Promise<PermissionResult> {
    if (context.mode !== 'sop') {
      return {
        behavior: 'deny',
        message: i18n.t('tools.sopOnly'),
      };
    }
    return { behavior: 'allow' };
  },

  async call(
    input: z.infer<typeof auditSchema>,
    context: AgentContext
  ): Promise<ToolResult<AuditOutput>> {
    try {
      const { chapterId, writtenRange, selfAssessment } = input;

      const chapters = await window.electronAPI.chapter.listByProject(context.projectId);
      const chapter = chapters.find((ch: { id: number }) => ch.id === chapterId);

      if (!chapter) {
        return {
          data: {
            status: 'rejected',
            chapterId,
            score: 0,
            verdict: 'rewrite',
            issues: [],
            message: i18n.t('tools.chapterNotFound', { id: chapterId }),
          },
          error: i18n.t('tools.chapterNotFound', { id: chapterId }),
        };
      }

      const auditResult = await runAudit(
        chapter.title,
        chapter.synopsis || '',
        chapter.content || '',
        writtenRange,
        selfAssessment,
        context.abortController.signal
      );

      const verdictLabel = auditResult.verdict === 'pass'
        ? i18n.t('tools.auditVerdictPass')
        : auditResult.verdict === 'revise'
          ? i18n.t('tools.auditVerdictRevise')
          : i18n.t('tools.auditVerdictRewrite');

      const detailsLines: string[] = [
        `**${i18n.t('tools.auditScoreLabel')}**：${auditResult.score}/100`,
        `**${i18n.t('tools.auditVerdictLabel')}**：${verdictLabel}`,
        '',
        `**${i18n.t('tools.auditAlignmentLabel')}**：${auditResult.verdict}`,
      ];
      if (auditResult.issues.length > 0) {
        detailsLines.push('', `**${i18n.t('tools.auditIssuesLabel')}**：`);
        auditResult.issues.forEach((iss, i) => detailsLines.push(`  ${i + 1}. ${iss}`));
      }
      if (auditResult.suggestions.length > 0) {
        detailsLines.push('', `**${i18n.t('tools.auditSuggestionsLabel')}**：`);
        auditResult.suggestions.forEach((sug, i) => detailsLines.push(`  ${i + 1}. ${sug}`));
      }

      const decision = await requestApproval({
        type: 'audit',
        title: i18n.t('tools.auditTitle', { title: chapter.title }),
        summary: i18n.t('tools.auditSummary', { score: auditResult.score, verdict: verdictLabel }),
        details: detailsLines.join('\n'),
        chapterId,
        issues: auditResult.issues,
        score: auditResult.score,
      }, context.abortController.signal);

      if (decision.approved) {
        return {
          data: {
            status: 'approved',
            chapterId,
            score: auditResult.score,
            verdict: auditResult.verdict,
            issues: auditResult.issues,
            message: i18n.t('tools.auditPassed', { score: auditResult.score }),
          },
        };
      }

      return {
        data: {
          status: 'rejected',
          chapterId,
          score: auditResult.score,
          verdict: auditResult.verdict,
          issues: auditResult.issues,
          message: i18n.t('tools.auditRejected'),
          feedback: decision.feedback,
        },
      };
    } catch (err) {
      return {
        data: {
          status: 'rejected',
          chapterId: input.chapterId,
          score: 0,
          verdict: 'rewrite',
          issues: [],
          message: i18n.t('tools.auditFailed'),
          feedback: errorMessage(err),
        },
        error: errorMessage(err),
      };
    }
  },
});
