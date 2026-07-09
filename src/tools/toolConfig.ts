import { createToolRegistry } from './Tool';
import type { AgentMode } from '../types/tool';

import { SearchTool } from './SearchTool';
import { ReadTool } from './ReadTool';
import { WriteTool } from './WriteTool';
import { EditTool } from './EditTool';
import { OutlineTool } from './OutlineTool';
import { SuggestionTool } from './SuggestionTool';
import { PlanTool } from './PlanTool';
import { AuditTool } from './AuditTool';

const toolRegistry = createToolRegistry();

toolRegistry.register(SearchTool);
toolRegistry.register(ReadTool);
toolRegistry.register(WriteTool);
toolRegistry.register(EditTool);
toolRegistry.register(OutlineTool);
toolRegistry.register(SuggestionTool);
toolRegistry.register(PlanTool);
toolRegistry.register(AuditTool);

export { toolRegistry };

export function getToolsForMode(mode: AgentMode) {
  return toolRegistry.getByMode(mode);
}
