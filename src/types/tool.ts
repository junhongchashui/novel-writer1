import type { ZodSchema } from 'zod';
import type { Chapter, Volume } from './global';

export type AgentMode = 'plan' | 'creative' | 'sop';

export interface ToolResult<T = unknown> {
  data: T;
  error?: string;
}

export interface PermissionResult {
  behavior: 'allow' | 'deny';
  message?: string;
  updatedInput?: unknown;
}

export interface AgentContext {
  mode: AgentMode;
  projectId: number;
  chapterId: number | null;
  chapters: Chapter[];
  volumes: Volume[];
  currentVolumeId: number | null;
  systemPrompt: string;
  abortController: AbortController;
}

export interface NovelTool<I = unknown, O = unknown> {
  name: string;
  aliases?: string[];
  inputSchema: ZodSchema<I>;
  description(): string;
  call(input: I, context: AgentContext): Promise<ToolResult<O>>;
  checkPermissions?(input: I, context: AgentContext): Promise<PermissionResult>;
  isEnabled(context: AgentContext): boolean;
  isReadOnly(): boolean;
  isConcurrencySafe(): boolean;
}

export interface ToolRegistryEntry {
  tool: NovelTool;
  handler: (input: unknown, context: AgentContext) => Promise<ToolResult>;
}

export interface ToolRegistry {
  register(tool: NovelTool): void;
  get(name: string): ToolRegistryEntry | undefined;
  getAll(): NovelTool[];
  getEnabled(context: AgentContext): NovelTool[];
  getByMode(mode: AgentContext['mode']): NovelTool[];
}
