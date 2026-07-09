import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, PermissionResult, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import { countChineseWords } from '../utils/format';
import i18n from '../i18n';

interface EditOutput {
  chapterId: number;
  title: string;
  replaced: boolean;
  wordCount: number;
}

const editSchema = z.object({
  chapterId: z.number().int().positive().describe('要编辑的章节 ID'),
  originalText: z.string().min(1).describe('要替换的原文文本'),
  newText: z.string().describe('替换后的目标文本'),
});

export const EditTool = buildTool<z.infer<typeof editSchema>, EditOutput>({
  name: 'edit',
  aliases: ['编辑', 'replace'],
  inputSchema: editSchema,
  description: () => i18n.t('tools.editDesc'),
  isReadOnly: () => false,

  async checkPermissions(
    _input: z.infer<typeof editSchema>,
    context: AgentContext
  ): Promise<PermissionResult> {
    if (context.mode === 'plan') {
      return {
        behavior: 'deny',
        message: i18n.t('tools.planModeNoModify'),
      };
    }
    return { behavior: 'allow' };
  },

  async call(
    input: z.infer<typeof editSchema>,
    context: AgentContext
  ): Promise<ToolResult<EditOutput>> {
    try {
      const { chapterId, originalText, newText } = input;

      const chapters = await window.electronAPI.chapter.listByProject(
        context.projectId
      );

      const chapter = chapters.find(
        (ch: { id: number }) => ch.id === chapterId
      );

      if (!chapter) {
        return {
          data: {
            chapterId,
            title: '',
            replaced: false,
            wordCount: 0,
          },
          error: i18n.t('tools.chapterNotFound', { id: chapterId }),
        };
      }

      const currentContent = chapter.content || '';

      if (!currentContent.includes(originalText)) {
        return {
          data: {
            chapterId,
            title: chapter.title,
            replaced: false,
            wordCount: chapter.word_count,
          },
          error: i18n.t('tools.originalTextNotFound'),
        };
      }

      const updatedContent = currentContent.replace(originalText, newText);

      await window.electronAPI.chapter.update(chapterId, {
        content: updatedContent,
      });

      const wordCount = countChineseWords(updatedContent);

      return {
        data: {
          chapterId,
          title: chapter.title,
          replaced: true,
          wordCount,
        },
      };
    } catch (err) {
      return {
        data: {
          chapterId: input.chapterId,
          title: '',
          replaced: false,
          wordCount: 0,
        },
        error: errorMessage(err),
      };
    }
  },
});
