import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, PermissionResult, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import { requestApproval } from '../services/agent/approvalManager';
import i18n from '../i18n';

interface PlanOutput {
  status: 'approved' | 'rejected';
  chapterId: number;
  message: string;
  feedback?: string;
}

const planSchema = z.object({
  chapterId: z.number().int().positive().describe('目标章节 ID'),
  title: z.string().describe('计划标题（如：第3章 开篇场景）'),
  summary: z.string().describe('一句话概述本节奏单元要写什么'),
  beats: z
    .array(
      z.object({
        content: z.string().describe('本节拍的具体内容'),
        purpose: z.string().describe('本节拍的目的（推进什么情节/塑造什么人物）'),
      })
    )
    .min(1)
    .describe('节拍列表（每个节拍是一个叙事单元）'),
  estimatedWords: z.number().int().positive().describe('预计字数'),
  outlineAlignment: z
    .string()
    .describe('说明本计划如何对齐章节 synopsis 与整体大纲'),
});

export const PlanTool = buildTool<z.infer<typeof planSchema>, PlanOutput>({
  name: 'plan',
  aliases: ['submit_plan', '提交计划'],
  inputSchema: planSchema,
  description: () => i18n.t('tools.planDesc'),
  isReadOnly: () => true,
  isEnabled: (context: AgentContext) => context.mode === 'sop',

  async checkPermissions(
    _input: z.infer<typeof planSchema>,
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
    input: z.infer<typeof planSchema>,
    _context: AgentContext
  ): Promise<ToolResult<PlanOutput>> {
    try {
      const { chapterId, title, summary, beats, estimatedWords, outlineAlignment } = input;

      const beatsText = beats
        .map((b, i) => `  ${i + 1}. ${b.content}\n     ${i18n.t('tools.planBeatPurpose', { purpose: b.purpose })}`)
        .join('\n');

      const details = [
        i18n.t('tools.planEstimatedWords', { count: estimatedWords }),
        '',
        i18n.t('tools.planBeatsList'),
        beatsText,
        '',
        i18n.t('tools.planOutlineAlignment', { alignment: outlineAlignment }),
      ].join('\n');

      const decision = await requestApproval({
        type: 'plan',
        title,
        summary,
        details,
        chapterId,
      }, _context.abortController.signal);

      if (decision.approved) {
        return {
          data: {
            status: 'approved',
            chapterId,
            message: i18n.t('tools.planApproved'),
          },
        };
      }

      return {
        data: {
          status: 'rejected',
          chapterId,
          message: i18n.t('tools.planRejected'),
          feedback: decision.feedback,
        },
      };
    } catch (err) {
      return {
        data: {
          status: 'rejected',
          chapterId: input.chapterId,
          message: i18n.t('tools.planSubmitFailed'),
          feedback: errorMessage(err),
        },
        error: errorMessage(err),
      };
    }
  },
});
