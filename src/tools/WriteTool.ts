import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, PermissionResult, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import { countChineseWords } from '../utils/format';
import i18n from '../i18n';

interface WriteOutput {
  chapterId: number;
  title: string;
  wordCount: number;
  operation: string;
}

const writeSchema = z.object({
  chapterId: z.number().int().positive().describe('目标章节 ID'),
  content: z.string().describe('要写入的文本内容'),
  operation: z
    .enum(['replace_all', 'append', 'insert'])
    .describe('操作类型：replace_all 替换全文，append 追加到末尾，insert 插入到指定位置'),
  position: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe('插入位置（字符偏移量），仅 insert 操作时有效'),
});

export const WriteTool = buildTool<z.infer<typeof writeSchema>, WriteOutput>({
  name: 'write',
  aliases: ['write_chapter', '写入'],
  inputSchema: writeSchema,
  description: () => i18n.t('tools.writeDesc'),
  isReadOnly: () => false,

  async checkPermissions(
    _input: z.infer<typeof writeSchema>,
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
    input: z.infer<typeof writeSchema>,
    context: AgentContext
  ): Promise<ToolResult<WriteOutput>> {
    try {
      const { chapterId, content, operation, position } = input;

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
            wordCount: 0,
            operation,
          },
          error: i18n.t('tools.chapterNotFound', { id: chapterId }),
        };
      }

      let finalContent: string;

      switch (operation) {
        case 'replace_all':
          finalContent = content;
          break;

        case 'append':
          finalContent = (chapter.content || '') + '\n' + content;
          break;

        case 'insert': {
          const existingContent = chapter.content || '';
          const insertPos =
            position !== undefined
              ? Math.min(position, existingContent.length)
              : existingContent.length;
          finalContent =
            existingContent.slice(0, insertPos) +
            content +
            existingContent.slice(insertPos);
          break;
        }
      }

      await window.electronAPI.chapter.update(chapterId, {
        content: finalContent,
      });

      const wordCount = countChineseWords(finalContent);

      return {
        data: {
          chapterId,
          title: chapter.title,
          wordCount,
          operation,
        },
      };
    } catch (err) {
      return {
        data: {
          chapterId: input.chapterId,
          title: '',
          wordCount: 0,
          operation: input.operation,
        },
        error: errorMessage(err),
      };
    }
  },
});
