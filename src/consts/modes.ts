import type { AgentMode } from '../types/tool';
import i18n from '../i18n';

export interface AgentModeConfig {
  value: AgentMode;
  labelKey: string;
  descriptionKey: string;
  icon: string;
}

export const AGENT_MODES: readonly AgentModeConfig[] = [
  {
    value: 'plan',
    labelKey: 'modes.plan',
    descriptionKey: 'modes.planDesc',
    icon: 'aim',
  },
  {
    value: 'creative',
    labelKey: 'modes.creative',
    descriptionKey: 'modes.creativeDesc',
    icon: 'edit',
  },
  {
    value: 'sop',
    labelKey: 'modes.sop',
    descriptionKey: 'modes.sopDesc',
    icon: 'safety-certificate',
  },
] as const;

export function isValidAgentMode(value: string): value is AgentMode {
  return AGENT_MODES.some((mode) => mode.value === value);
}

export function getAgentModeConfig(mode: AgentMode): AgentModeConfig {
  const config = AGENT_MODES.find((m) => m.value === mode);
  if (!config) {
    throw new Error(`Unknown agent mode: ${mode}`);
  }
  return config;
}

export function getAgentModeLabel(mode: AgentMode): string {
  return i18n.t(getAgentModeConfig(mode).labelKey);
}

export function getAgentModeDescription(mode: AgentMode): string {
  return i18n.t(getAgentModeConfig(mode).descriptionKey);
}
