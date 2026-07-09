import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import i18n from '../i18n';

interface SearchMatch {
  chapterId: number;
  chapterTitle: string;
  volumeTitle: string;
  snippet: string;
  lineNumber: number;
}

interface SearchOutput {
  matches: SearchMatch[];
  totalMatches: number;
  query: string;
}

const searchSchema = z.object({
  query: z.string().describe('要搜索的关键词或短语'),
  maxResults: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe('最大返回结果数量，默认 10'),
});

export const SearchTool = buildTool<z.infer<typeof searchSchema>, SearchOutput>({
  name: 'search',
  aliases: ['搜索'],
  inputSchema: searchSchema,
  description: () => i18n.t('tools.searchDesc'),
  isReadOnly: () => true,
  isEnabled: () => true,

  async call(
    input: z.infer<typeof searchSchema>,
    context: AgentContext
  ): Promise<ToolResult<SearchOutput>> {
    try {
      const { query, maxResults } = input;
      const limit = maxResults ?? 10;

      const results = await window.electronAPI.chapter.search(
        context.projectId,
        query
      );

      const matches: SearchMatch[] = results.slice(0, limit).map((r) => ({
        chapterId: r.chapterId,
        chapterTitle: r.chapterTitle,
        volumeTitle: r.volumeTitle,
        snippet: r.snippet,
        lineNumber: r.lineNumber,
      }));

      return {
        data: {
          matches,
          totalMatches: results.length,
          query,
        },
      };
    } catch (err) {
      return {
        data: { matches: [], totalMatches: 0, query: input.query },
        error: errorMessage(err),
      };
    }
  },
});
