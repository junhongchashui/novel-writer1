export interface AgentDefinition {
  agentType: string;
  whenToUse: string;
  tools: string[];
  disallowedTools?: string[];
  systemPrompt: string;
  model?: string;
  maxTurns?: number;
}

export const BUILT_IN_AGENTS: readonly AgentDefinition[] = [
  {
    agentType: 'writer',
    whenToUse:
      'Use this agent for creative writing tasks: drafting new chapters, continuing an existing chapter, expanding scenes, revising prose, or writing dialogue.',
    tools: [
      'read_chapter',
      'write_chapter',
      'search_chapters',
      'get_chapter_context',
      'get_outline',
      'get_characters',
      'get_worldbuilding',
    ],
    systemPrompt:
      'You are a professional Chinese novel writer. Produce high-quality, engaging prose in Chinese. Follow the author\'s established style, tone, and character voices. Stay consistent with existing plot points and worldbuilding.',
    maxTurns: 15,
  },
  {
    agentType: 'outliner',
    whenToUse:
      'Use this agent for planning and outlining: creating chapter outlines, designing plot arcs, structuring volumes, planning character arcs, or organizing worldbuilding.',
    tools: [
      'get_outline',
      'set_outline',
      'get_characters',
      'set_characters',
      'get_worldbuilding',
      'set_worldbuilding',
      'search_chapters',
    ],
    systemPrompt:
      'You are a professional Chinese novel planner and outliner. Help the author structure their novel logically, create compelling plot arcs, develop consistent character journeys, and build immersive worldbuilding. Provide clear, actionable plans in Chinese.',
    maxTurns: 10,
  },
  {
    agentType: 'editor',
    whenToUse:
      'Use this agent for editing and revision: proofreading, consistency checking, pacing analysis, style polishing, and providing constructive feedback on existing chapters.',
    tools: [
      'read_chapter',
      'write_chapter',
      'search_chapters',
      'get_chapter_context',
      'get_outline',
      'get_characters',
    ],
    disallowedTools: ['set_outline', 'set_characters', 'set_worldbuilding'],
    systemPrompt:
      'You are a professional Chinese novel editor. Review chapters for grammar, style consistency, pacing, character voice, and plot coherence. Provide detailed, constructive feedback in Chinese. When editing, preserve the author\'s unique voice.',
    maxTurns: 8,
  },
] as const;
