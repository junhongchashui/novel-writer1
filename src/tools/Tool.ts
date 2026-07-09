import type { ZodSchema } from 'zod';
import type {
  AgentContext,
  NovelTool,
  PermissionResult,
  ToolResult,
  ToolRegistry,
  ToolRegistryEntry,
} from '../types/tool';
import { errorMessage } from '../utils/errors';

interface ToolDefaults {
  isEnabled: (context: AgentContext) => boolean;
  isConcurrencySafe: () => boolean;
  isReadOnly: () => boolean;
  checkPermissions: (input: unknown, context: AgentContext) => Promise<PermissionResult>;
}

const TOOL_DEFAULTS: ToolDefaults = {
  isEnabled: () => true,
  isConcurrencySafe: () => false,
  isReadOnly: () => false,
  checkPermissions: async () => ({ behavior: 'allow' }),
};

export type NovelToolDef<I = unknown, O = unknown> = {
  name: string;
  aliases?: string[];
  inputSchema: ZodSchema<I>;
  description: () => string;
  call: (input: I, context: AgentContext) => Promise<ToolResult<O>>;
  isEnabled?: (context: AgentContext) => boolean;
  isConcurrencySafe?: () => boolean;
  isReadOnly?: () => boolean;
  checkPermissions?: (input: I, context: AgentContext) => Promise<PermissionResult>;
};

export function buildTool<I, O>(def: NovelToolDef<I, O>): NovelTool<I, O> {
  return {
    ...TOOL_DEFAULTS,
    ...def,
  };
}

export function createToolRegistry(): ToolRegistry {
  const registry: Map<string, ToolRegistryEntry> = new Map();

  function register(tool: NovelTool): void {
    registry.set(tool.name, {
      tool,
      handler: async (input: unknown, context: AgentContext) => {
        try {
          const parsed = tool.inputSchema.parse(input);
          return await tool.call(parsed, context);
        } catch (err) {
          return { data: null, error: errorMessage(err) };
        }
      },
    });

    if (tool.aliases) {
      for (const alias of tool.aliases) {
        registry.set(alias, {
          tool,
          handler: registry.get(tool.name)!.handler,
        });
      }
    }
  }

  function get(name: string): ToolRegistryEntry | undefined {
    return registry.get(name);
  }

  function getAll(): NovelTool[] {
    const seen = new Set<string>();
    const tools: NovelTool[] = [];
    for (const [, entry] of registry) {
      if (!seen.has(entry.tool.name)) {
        seen.add(entry.tool.name);
        tools.push(entry.tool);
      }
    }
    return tools;
  }

  function getEnabled(context: AgentContext): NovelTool[] {
    return getAll().filter((tool) => tool.isEnabled(context));
  }

  function getByMode(mode: AgentContext['mode']): NovelTool[] {
    if (mode === 'plan') {
      return getAll().filter((tool) => tool.isReadOnly());
    }
    return getAll();
  }

  return { register, get, getAll, getEnabled, getByMode };
}
