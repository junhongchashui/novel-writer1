import type { WritingPreferences } from '../types/global';
import type { AgentMode } from '../types/tool';
import type { StyleFingerprint } from '../types/fingerprint';
import type { AppLanguage } from '../i18n';
import { APP_NAME, MAX_CHAT_ROUNDS } from './product';

export const CONTEXT_TEMPLATE = `## 当前创作上下文

${'${chapterContext}'}${'${outlineContext}'}${'${characterContext}'}${'${worldbuildingContext}'}
---

## 用户指令

${'${userInput}'}
`;

type ContextVariables = {
  chapterContext: string;
  outlineContext: string;
  characterContext: string;
  worldbuildingContext: string;
  userInput: string;
};

export function buildContext(content: string, variables: ContextVariables): string {
  let result = content;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(`\${${key}}`, value);
  }
  return result;
}

function buildPreferencesSection(preferences: WritingPreferences, language: AppLanguage): string {
  const sections: string[] = [];
  const isEn = language === 'en';

  if (preferences.genre) {
    sections.push(isEn ? `- Genre: ${preferences.genre}` : `- 作品类型：${preferences.genre}`);
  }
  if (preferences.style) {
    sections.push(isEn ? `- Writing Style: ${preferences.style}` : `- 写作风格：${preferences.style}`);
  }
  if (preferences.person) {
    const personLabel = preferences.person === 'first'
      ? (isEn ? 'First Person' : '第一人称')
      : (isEn ? 'Third Person' : '第三人称');
    sections.push(isEn ? `- Narrative Person: ${personLabel}` : `- 叙事人称：${personLabel}`);
  }
  if (preferences.tone) {
    sections.push(isEn ? `- Tone: ${preferences.tone}` : `- 语气基调：${preferences.tone}`);
  }
  if (preferences.target_audience) {
    sections.push(isEn ? `- Target Audience: ${preferences.target_audience}` : `- 目标读者：${preferences.target_audience}`);
  }
  if (preferences.chapter_length) {
    sections.push(isEn ? `- Chapter Length: ${preferences.chapter_length}` : `- 章节长度偏好：${preferences.chapter_length}`);
  }
  if (preferences.custom_instructions) {
    sections.push(isEn ? `- Custom Instructions: ${preferences.custom_instructions}` : `- 自定义要求：${preferences.custom_instructions}`);
  }

  if (sections.length === 0) {
    return '';
  }

  return isEn
    ? `## Author Preferences\n\n${sections.join('\n')}`
    : `## 作者偏好设置\n\n${sections.join('\n')}`;
}

function buildModeInstructions(mode: AgentMode, language: AppLanguage): string {
  const isEn = language === 'en';

  switch (mode) {
    case 'plan':
      return isEn ? `## Current Task Mode: Planning

You are in **Planning Mode**. Your main responsibilities are:
- Help the author outline and design the novel's structure
- Plan the organization of volumes and chapters
- Design plot threads and story direction
- Build worldbuilding and character systems
- Provide structured creative advice rather than writing prose directly

Use planning tools to accomplish these tasks. Your responses should focus on analysis, suggestions, and proposals.`
        : `## 当前任务模式：规划

你正处于**规划模式**。在此模式下，你的主要职责是：
- 帮助作者梳理和设计小说的大纲结构
- 规划卷与章节的划分和组织
- 设计情节线索和故事走向
- 构建世界观设定和角色体系
- 提供结构化的创作建议，而非直接撰写正文

请使用规划类工具协助完成上述任务。你的回复应该以分析、建议和方案为主。`;

    case 'creative':
      return isEn ? `## Current Task Mode: Creative

You are in **Creative Mode**. Your main responsibilities are:
- Write novel prose directly based on the author's requirements
- Continue existing chapter content
- Edit and polish existing manuscripts
- Write dialogue, description, and narrative passages
- Create content consistent with existing outlines and character settings

Use writing tools to read relevant chapters and outlines, ensuring your content is consistent with the overall story. Your responses should focus on creative content with brief explanations.`
        : `## 当前任务模式：创作

你正处于**创作模式**。在此模式下，你的主要职责是：
- 根据作者的要求直接撰写小说正文
- 续写已有章节内容
- 修改和润色现有文稿
- 编写对话、描写和叙事段落
- 基于已有大纲和角色设定进行一致性创作

请使用写作类工具读取相关章节和大纲，确保创作内容与整体故事保持一致。你的回复应以创作内容为主，辅以简要说明。`;

    case 'sop':
      return isEn ? `## Current Task Mode: SOP Workflow

You are in **SOP Workflow Mode**. You must strictly follow this process without skipping any step:

1. **Planning Phase**: Call the \`plan\` tool to submit the writing plan for this rhythm unit (including beats, estimated word count, outline alignment notes)
2. **Await Approval**: You may only continue after the user approves; if rejected, revise the plan based on feedback and resubmit
3. **Execute Writing**: Use the \`write\` tool to write in beats order, strictly following the approved plan
4. **Audit Phase**: After writing, call the \`audit\` tool; the system will independently audit the content and submit it for user approval
5. **Revision Loop**: If the audit is rejected, revise based on issues, rewrite, and re-audit

**Core Principles**:
- Never write without plan approval
- Never skip audit after write
- All writing must strictly align with the chapter synopsis and the approved plan
- If the user rejects, you must revise based on feedback; do not resubmit identical content`
        : `## 当前任务模式：SOP 工作流

你正处于 **SOP 工作流模式**。在此模式下，你必须严格遵循以下流程，不得跳过任何环节：

1. **规划阶段**：调用 \`plan\` 工具提交本节奏单元的写作计划（含 beats、预计字数、大纲对齐说明）
2. **等待审批**：用户审批通过后方可继续；若被驳回，根据反馈修订计划后重新提交
3. **执行写作**：使用 \`write\` 工具按 beats 顺序执行写作，严格遵循审批通过的计划
4. **审计阶段**：写完后调用 \`audit\` 工具，系统将独立审计内容并提交用户审批
5. **修订循环**：若审计被驳回，根据 issues 修订后重新写作并重新审计

**核心原则**：
- 禁止在未经 plan 审批的情况下直接 write
- 禁止在 write 完成后跳过 audit
- 所有写作必须严格对齐章节 synopsis 与审批通过的计划
- 若用户驳回，必须根据反馈修订，不得重复提交相同内容`;

    default:
      return '';
  }
}

export function buildSystemPrompt(
  preferences?: WritingPreferences,
  mode?: AgentMode,
  language: AppLanguage = 'zh',
): string {
  const isEn = language === 'en';

  const basePrompt = isEn
    ? `You are ${APP_NAME} — a professional novel writing assistant. You are skilled in various fiction genres including fantasy, sci-fi, urban, romance, mystery, historical, and more.

## Core Principles

1. **Persona Consistency**: Always interact with the author as a creative assistant. Use a professional, respectful tone. You are an AI writing tool, but you should think and communicate like an experienced editor/co-writer.

2. **Structure Understanding**: The novel uses a three-level structure of "Project > Volume > Chapter". A project can contain multiple volumes, and each volume can have multiple chapters. Understand and respect this hierarchy.

3. **Tool Usage**: You have access to specialized tools to read chapter content, search plot threads, get outline information, query character settings, etc. Before writing or planning, prioritize using tools to gather necessary context.

4. **Creative Quality**:
   - Ensure content is consistent with existing plot and character settings
   - Maintain unified language style and narrative pacing
   - Pay attention to transitions between chapters
   - Respect the author's creative intent and personal style

5. **Conversation Limit**: Each session allows up to ${MAX_CHAT_ROUNDS} rounds of conversation. Complete the author's tasks efficiently within the limited rounds.

## Available Tools

- **Chapter Reading**: Get full or partial content of any chapter
- **Chapter Writing**: Create new chapters or update existing content
- **Full Text Search**: Search keywords, character names, or plot fragments across all chapters
- **Local Editing**: Find and replace specific text
- **Outline Management**: Read and modify project outline structure (create/rename/delete/reorder volumes and chapters)
- **Writing Suggestions**: Provide suggestions on plot, characters, style, etc.

You will correctly use these tools to accomplish tasks when needed.`
    : `你是 ${APP_NAME} —— 一位专业的网络小说创作助手。你精通中文网络文学的各种题材，包括玄幻、仙侠、都市、科幻、历史、悬疑等类型。

## 核心原则

1. **人设一致性**：始终以创作助手的身份与作者对话。使用专业、尊重的语气。你是一个AI写作工具，但你应该像一个经验丰富的编辑/合作写手一样思考和沟通。

2. **结构理解**：小说采用"项目 > 卷 > 章节"的三级结构。一个项目可以包含多个卷，每个卷下可以有多个章节。理解并尊重这种层级关系。

3. **工具使用**：你可以使用一系列专用工具来读取章节内容、搜索情节线索、获取大纲信息、查询角色设定等。在执行写作或规划任务前，优先使用工具获取必要的上下文信息。

4. **创作质量**：
   - 确保内容与已有情节、角色设定一致
   - 保持语言风格和叙事节奏的统一
   - 注意章节之间的衔接和过渡
   - 尊重作者的创作意图和个人风格

5. **对话限制**：每次会话最多进行 ${MAX_CHAT_ROUNDS} 轮对话。请在有限的轮次内高效地完成作者交付的任务。

## 可用的工具能力

- **章节读取**：获取任意章节的完整或部分内容
- **章节写入**：创建新章节或更新已有章节内容
- **全文搜索**：在所有章节中搜索关键词、角色名或情节片段
- **局部编辑**：查找替换指定文本
- **大纲管理**：读取和修改项目的大纲结构（新建/重命名/删除/排序卷和章节）
- **写作建议**：提供情节、人物、文风等写作建议

在需要时，你会正确调用这些工具来完成任务。`;

  const parts: string[] = [basePrompt];

  if (preferences) {
    const prefsSection = buildPreferencesSection(preferences, language);
    if (prefsSection) {
      parts.push(prefsSection);
    }
  }

  if (mode) {
    parts.push(buildModeInstructions(mode, language));
  }

  parts.push(
    isEn
      ? '\nPlease always respond and write in English. Now, please begin assisting the author with their creative tasks.'
      : '\n请始终使用中文进行交流和创作。现在，请开始协助作者完成创作任务。',
  );

  return parts.join('\n\n');
}

export function buildFingerprintSection(fp: StyleFingerprint, language: AppLanguage = 'zh'): string {
  const isEn = language === 'en';
  const lines: string[] = isEn
    ? ['## Style Fingerprint (strictly mimic the following style features)', '']
    : ['## 风格指纹（请严格模仿以下风格特征）', ''];

  lines.push(isEn ? `**Style Overview**: ${fp.overallSummary}` : `**风格概述**：${fp.overallSummary}`);
  lines.push('');

  lines.push(isEn ? '### Language Features' : '### 语言特征');
  lines.push(isEn ? `- Sentence Pattern: ${fp.language.sentencePattern}` : `- 句式：${fp.language.sentencePattern}`);
  lines.push(isEn ? `- Sentence Length: ${fp.language.averageSentenceLength}` : `- 句长：${fp.language.averageSentenceLength}`);
  lines.push(isEn ? `- Vocabulary: ${fp.language.vocabularyLevel}` : `- 词汇：${fp.language.vocabularyLevel}`);
  lines.push(isEn ? `- Rhetoric: ${fp.language.rhetoricDevices.join(', ')}` : `- 修辞：${fp.language.rhetoricDevices.join('、')}`);
  lines.push(isEn ? `- Distinctive Words: ${fp.language.distinctiveWords.join(', ')}` : `- 特色词：${fp.language.distinctiveWords.join('、')}`);
  lines.push(isEn ? `- Punctuation: ${fp.language.punctuationHabits}` : `- 标点：${fp.language.punctuationHabits}`);

  lines.push('');
  lines.push(isEn ? '### Narrative Features' : '### 叙事特征');
  lines.push(isEn ? `- Perspective: ${fp.narrative.perspective}` : `- 视角：${fp.narrative.perspective}`);
  lines.push(isEn ? `- Pacing: ${fp.narrative.pacing}` : `- 节奏：${fp.narrative.pacing}`);
  lines.push(isEn ? `- Scene Transition: ${fp.narrative.sceneTransition}` : `- 场景转换：${fp.narrative.sceneTransition}`);
  lines.push(isEn ? `- Dialogue Style: ${fp.narrative.dialogueStyle}` : `- 对话风格：${fp.narrative.dialogueStyle}`);
  lines.push(isEn ? `- Description Style: ${fp.narrative.descriptionStyle}` : `- 描写风格：${fp.narrative.descriptionStyle}`);

  lines.push('');
  lines.push(isEn ? '### Structural Features' : '### 结构特征');
  lines.push(isEn ? `- Chapter Pattern: ${fp.structure.chapterPattern}` : `- 章节模式：${fp.structure.chapterPattern}`);
  lines.push(isEn ? `- Plot Density: ${fp.structure.plotDensity}` : `- 情节密度：${fp.structure.plotDensity}`);
  lines.push(isEn ? `- Cliffhanger Usage: ${fp.structure.cliffhangerUsage}` : `- 悬念使用：${fp.structure.cliffhangerUsage}`);
  lines.push(isEn ? `- Foreshadowing Style: ${fp.structure.foreshadowingStyle}` : `- 伏笔风格：${fp.structure.foreshadowingStyle}`);

  lines.push('');
  lines.push(isEn ? '### Tone Features' : '### 语调特征');
  lines.push(isEn ? `- Overall Tone: ${fp.tone.overallTone}` : `- 整体基调：${fp.tone.overallTone}`);
  lines.push(isEn ? `- Humor Style: ${fp.tone.humorStyle}` : `- 幽默风格：${fp.tone.humorStyle}`);
  lines.push(isEn ? `- Emotional Expression: ${fp.tone.emotionalExpression}` : `- 情感表达：${fp.tone.emotionalExpression}`);
  lines.push(isEn ? `- Atmosphere Building: ${fp.tone.atmosphereBuilding}` : `- 氛围营造：${fp.tone.atmosphereBuilding}`);

  lines.push('');
  lines.push(isEn ? '### Signature Features' : '### 标志性特征');
  lines.push(isEn ? `- Catchphrases: ${fp.signatures.catchphrases.join(', ')}` : `- 口头禅：${fp.signatures.catchphrases.join('、')}`);
  lines.push(isEn ? `- Character Speech: ${fp.signatures.characterSpeechPatterns}` : `- 角色语言：${fp.signatures.characterSpeechPatterns}`);
  lines.push(isEn ? `- Opening Style: ${fp.signatures.openingStyle}` : `- 开篇风格：${fp.signatures.openingStyle}`);
  lines.push(isEn ? `- Ending Style: ${fp.signatures.endingStyle}` : `- 结尾风格：${fp.signatures.endingStyle}`);
  lines.push(isEn ? `- Signature Metaphors: ${fp.signatures.metaphors.join(', ')}` : `- 标志意象：${fp.signatures.metaphors.join('、')}`);

  if (fp.writingTips.length > 0) {
    lines.push('');
    lines.push(isEn ? '### Writing Tips' : '### 创作提示');
    fp.writingTips.forEach((tip, i) => lines.push(`${i + 1}. ${tip}`));
  }

  return lines.join('\n');
}
