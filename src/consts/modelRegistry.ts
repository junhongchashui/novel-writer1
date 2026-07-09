export interface ModelContextInfo {
  contextWindow: number;
  maxOutputTokens: number;
}

const MODEL_REGISTRY: Array<{ pattern: string; info: ModelContextInfo }> = [
  { pattern: 'gpt-4o', info: { contextWindow: 128000, maxOutputTokens: 16384 } },
  { pattern: 'gpt-4-turbo', info: { contextWindow: 128000, maxOutputTokens: 4096 } },
  { pattern: 'gpt-4', info: { contextWindow: 8192, maxOutputTokens: 4096 } },
  { pattern: 'gpt-3.5', info: { contextWindow: 16385, maxOutputTokens: 4096 } },
  { pattern: 'claude-3-5-sonnet', info: { contextWindow: 200000, maxOutputTokens: 8192 } },
  { pattern: 'claude-3-opus', info: { contextWindow: 200000, maxOutputTokens: 4096 } },
  { pattern: 'claude-3-haiku', info: { contextWindow: 200000, maxOutputTokens: 4096 } },
  { pattern: 'deepseek', info: { contextWindow: 64000, maxOutputTokens: 8192 } },
  { pattern: 'qwen', info: { contextWindow: 32000, maxOutputTokens: 8192 } },
  { pattern: 'moonshot', info: { contextWindow: 128000, maxOutputTokens: 8192 } },
  { pattern: 'glm-4', info: { contextWindow: 128000, maxOutputTokens: 4096 } },
  { pattern: 'glm-5', info: { contextWindow: 128000, maxOutputTokens: 8192 } },
];

const DEFAULT_CONTEXT: ModelContextInfo = { contextWindow: 8192, maxOutputTokens: 4096 };

export function getModelContextInfo(modelName: string): ModelContextInfo {
  if (!modelName) return DEFAULT_CONTEXT;
  const lower = modelName.toLowerCase();
  for (const entry of MODEL_REGISTRY) {
    if (lower.includes(entry.pattern)) {
      return entry.info;
    }
  }
  return DEFAULT_CONTEXT;
}
