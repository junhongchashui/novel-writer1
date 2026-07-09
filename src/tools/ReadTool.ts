import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import i18n from '../i18n';

interface ChapterContent {
  chapterId: number;
  title: string;
  content: string;
  wordCount: number;
  volumeTitle: string;
}

const readSchema = z.object({
  chapterId: z.number().int().positive().describe('要读取的章节 ID'),
});

export const ReadTool = buildTool<z.infer<typeof readSchema>, ChapterContent>({
  name: 'read',
  aliases: ['read_chapter', '读取'],
  inputSchema: readSchema,
  description: () => i18n.t('tools.readDesc'),
  isReadOnly: () => true,
  isEnabled: () => true,

  async call(
    input: z.infer<typeof readSchema>,
    context: AgentContext
  ): Promise<ToolResult<ChapterContent>> {
    try {
      const chapters = await window.electronAPI.chapter.listByProject(
        context.projectId
      );

      const chapter = chapters.find(
        (ch: { id: number }) => ch.id === input.chapterId
      );

      if (!chapter) {
        return {
          data: {
            chapterId: input.chapterId,
            title: '',
            content: '',
            wordCount: 0,
            volumeTitle: '',
          },
          error: i18n.t('tools.chapterNotFound', { id: input.chapterId }),
        };
      }

      return {
        data: {
          chapterId: chapter.id,
          title: chapter.title,
          content: chapter.content,
          wordCount: chapter.word_count,
          volumeTitle: chapter.volume_title,
        },
      };
    } catch (err) {
      return {
        data: {
          chapterId: input.chapterId,
          title: '',
          content: '',
          wordCount: 0,
          volumeTitle: '',
        },
        error: errorMessage(err),
      };
    }
  },
});
