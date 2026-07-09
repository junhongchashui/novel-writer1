import type { AgentMode } from '../../types/tool';
import i18n from '../../i18n';

/**
 * 工具名称必须与 src/tools/*.ts 中 buildTool({ name: ... }) 的主名称保持一致。
 * 注册表（Tool.ts）会同时按 name 和 aliases 建立索引，但此处应使用主名称以避免歧义。
 *
 * 只读工具（计划模式可用）：read / search / suggest
 * 写入工具（仅创作模式追加可用）：write / edit / outline
 * SOP 工具（SOP 模式可用）：read / search / suggest / outline / plan / audit / write
 */
const READ_ONLY_TOOLS = ['read', 'search', 'suggest'];

const WRITE_TOOLS = ['write', 'edit', 'outline'];

const SOP_TOOLS = ['read', 'search', 'suggest', 'outline', 'plan', 'audit', 'write'];

export function getToolsForMode(mode: AgentMode): string[] {
  switch (mode) {
    case 'plan':
      return [...READ_ONLY_TOOLS];
    case 'creative':
      return [...READ_ONLY_TOOLS, ...WRITE_TOOLS];
    case 'sop':
      return [...SOP_TOOLS];
    default:
      return [...READ_ONLY_TOOLS];
  }
}

export function getModeSystemInstruction(mode: AgentMode): string {
  switch (mode) {
    case 'plan':
      return i18n.t('modes.planInstruction');
    case 'creative':
      return i18n.t('modes.creativeInstruction');
    case 'sop':
      return i18n.t('modes.sopInstruction');
    default:
      return '';
  }
}

export function isWriteTool(toolName: string): boolean {
  return WRITE_TOOLS.includes(toolName);
}

export function getModeReadOnlyTools(): string[] {
  return [...READ_ONLY_TOOLS];
}
