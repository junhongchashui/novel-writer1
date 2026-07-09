export type MessageRole = 'user' | 'assistant' | 'tool' | 'system';

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result?: string;
  status: 'pending' | 'running' | 'done' | 'error';
  timestamp?: number;
}

export interface Thought {
  id: string;
  text: string;
  timestamp: number;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  toolCalls?: ToolCall[];
  thoughts?: Thought[];
  timestamp: number;
}

export type StreamEventType =
  | 'text_delta'
  | 'tool_call'
  | 'tool_result'
  | 'done'
  | 'error'
  | 'compact';

export interface StreamEvent {
  type: StreamEventType;
  data: unknown;
}

export interface TextDeltaEvent extends StreamEvent {
  type: 'text_delta';
  data: string;
}

export interface ToolCallEvent extends StreamEvent {
  type: 'tool_call';
  data: ToolCall;
}

export interface ToolResultEvent extends StreamEvent {
  type: 'tool_result';
  data: ToolCall;
}

export interface StreamDoneEvent extends StreamEvent {
  type: 'done';
  data: { finishReason: string; usage?: { inputTokens: number; outputTokens: number } };
}

export interface StreamErrorEvent extends StreamEvent {
  type: 'error';
  data: { message: string; code?: string };
}

export interface StreamCompactEvent extends StreamEvent {
  type: 'compact';
  data: { before: number; after: number };
}

export interface Conversation {
  id: number;
  projectId: number;
  title: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
