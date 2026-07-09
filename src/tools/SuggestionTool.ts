import { z } from 'zod';
import { buildTool } from './Tool';
import type { AgentContext, ToolResult } from '../types/tool';
import { errorMessage } from '../utils/errors';
import i18n from '../i18n';

interface SuggestionOutput {
  type: string;
  suggestion: string;
  context?: string;
}

const suggestionSchema = z.object({
  type: z
    .enum(['plot', 'character', 'style', 'preview', 'general'])
    .describe(
      '建议类型：plot 情节分析，character 人物塑造，style 文风建议，preview 内容预览，general 综合建议'
    ),
  context: z
    .string()
    .optional()
    .describe('额外的上下文信息，用于生成更精准的建议'),
});

export const SuggestionTool = buildTool<
  z.infer<typeof suggestionSchema>,
  SuggestionOutput
>({
  name: 'suggest',
  aliases: ['建议', 'writing_suggest'],
  inputSchema: suggestionSchema,
  description: () => i18n.t('tools.suggestionDesc'),
  isReadOnly: () => true,
  isEnabled: () => true,

  async call(
    input: z.infer<typeof suggestionSchema>,
    context: AgentContext
  ): Promise<ToolResult<SuggestionOutput>> {
    try {
      const { type, context: extraContext } = input;

      const chapterContextParts: string[] = [];

      for (const ch of context.chapters) {
        chapterContextParts.push(
          `[${ch.volume_title}] ${ch.title} (${ch.word_count}字)`
        );
      }

      const chapterContext = chapterContextParts.join('\n');

      const suggestions: Record<string, string> = {
        plot: `【情节分析建议】

当前项目结构：
${chapterContext || '暂无章节内容'}

建议事项：
1. 审视整体情节线是否连贯，是否存在逻辑断层
2. 检查冲突设置是否合理、紧张感是否递进
3. 确认转折点/高潮的位置是否合理
4. 可能存在的伏笔遗漏或前后矛盾之处
5. 分卷之间的衔接是否自然平滑

${extraContext ? `\n基于以下补充信息的分析：\n${extraContext}` : ''}`,

        character: `【人物塑造建议】

当前项目结构：
${chapterContext || '暂无章节内容'}

建议事项：
1. 主要人物的成长弧线是否清晰
2. 人物对话是否符合自身性格特征
3. 配角是否过于扁平，是否需要丰富
4. 人物动机是否明确、行为是否合理
5. 人物关系网是否有机、互动是否真实

${extraContext ? `\n基于以下补充信息的分析：\n${extraContext}` : ''}`,

        style: `【文风建议】

当前项目结构：
${chapterContext || '暂无章节内容'}

建议事项：
1. 叙事节奏是否恰当——是否有拖沓或过于仓促的部分
2. 描写与对话的比例是否均衡
3. 文笔风格是否统一、是否有不协调之处
4. 视角切换是否自然、人称是否统一
5. 语言风格与目标题材是否匹配

${extraContext ? `\n基于以下补充信息的分析：\n${extraContext}` : ''}`,

        preview: `【内容预览】

当前项目结构：
${chapterContext || '暂无章节内容'}

欢迎进行内容预览！请告诉我您想要预览的具体内容，例如：
- 预览特定章节的内容摘要
- 预览某个情节线索的发展
- 预览人物在当前阶段的表现

${extraContext ? `\n您的补充信息：\n${extraContext}` : ''}`,

        general: `【综合写作建议】

当前项目结构：
${chapterContext || '暂无章节内容'}

建议事项：
1. 整体评估：结构完整性、节奏把控、人物塑造
2. 亮点分析：目前作品的突出优势
3. 改进空间：需要优化的重点领域
4. 后续方向：建议的创作优先级排序
5. 读者体验：目标读者可能的阅读感受

${extraContext ? `\n基于以下补充信息的综合分析：\n${extraContext}` : ''}`,
      };

      return {
        data: {
          type,
          suggestion: suggestions[type] || suggestions.general,
          context: extraContext,
        },
      };
    } catch (err) {
      return {
        data: {
          type: input.type,
          suggestion: '',
        },
        error: errorMessage(err),
      };
    }
  },
});
