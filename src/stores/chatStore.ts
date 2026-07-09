import { create } from 'zustand';
import type { Message, Conversation } from '../types/message';
import type { ApprovalRequest } from '../services/agent/approvalManager';
import { cancelApproval } from '../services/agent/approvalManager';
import i18n from '../i18n';

interface ChatState {
  messages: Message[];
  conversations: Conversation[];
  activeConversationId: number | null;
  isLoading: boolean;
  isStreaming: boolean;
  streamingText: string;
  abortController: AbortController | null;
  error: string | null;
  lastUserInput: string;
  currentProjectId: number | null;
  pendingApproval: ApprovalRequest | null;

  sendMessage: (text: string) => void;
  clearChat: () => void;
  abortGeneration: () => void;
  addMessage: (msg: Message) => void;
  setStreamingText: (text: string) => void;
  appendStreamText: (delta: string) => void;
  setError: (err: string) => void;
  clearError: () => void;
  setLastUserInput: (text: string) => void;
  popLastUserInput: () => string;
  loadHistory: (projectId: number) => Promise<void>;
  requestPersist: () => void;
  setPendingApproval: (req: ApprovalRequest | null) => void;

  loadConversations: (projectId: number) => Promise<void>;
  createConversation: (title?: string) => Promise<void>;
  switchConversation: (conversationId: number) => Promise<void>;
  renameConversation: (conversationId: number, title: string) => Promise<void>;
  deleteConversation: (conversationId: number) => Promise<void>;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;
const PERSIST_DELAY_MS = 600;

function schedulePersist(
  conversationId: number | null,
  messages: Message[]
): void {
  if (conversationId == null) return;
  if (persistTimer !== null) {
    clearTimeout(persistTimer);
  }
  persistTimer = setTimeout(() => {
    void persistMessages(conversationId, messages);
    persistTimer = null;
  }, PERSIST_DELAY_MS);
}

async function persistMessages(
  conversationId: number,
  messages: Message[]
): Promise<void> {
  try {
    const toSave = messages
      .filter(
        (m) =>
          m.content.trim() ||
          (m.toolCalls && m.toolCalls.length > 0) ||
          (m.thoughts && m.thoughts.length > 0)
      )
      .map((m) => ({
        role: m.role,
        content: JSON.stringify(m),
      }));
    await window.electronAPI.conversation.replaceMessages(conversationId, toSave);
  } catch (err) {
    console.error('[chatStore] persistMessages failed:', err);
  }
}

function parseConversationRow(row: {
  id: number;
  project_id: number;
  title: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}): Conversation {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseMessageRow(row: {
  id: number;
  role: string;
  content: string;
  timestamp: string;
}): Message | null {
  try {
    const parsed = JSON.parse(row.content) as Message;
    if (parsed && typeof parsed.role === 'string' && typeof parsed.content === 'string') {
      return {
        ...parsed,
        id: parsed.id || generateId(),
        timestamp: parsed.timestamp || Date.now(),
      };
    }
  } catch {
    return {
      id: generateId(),
      role: row.role as Message['role'],
      content: row.content,
      timestamp: Date.now(),
    };
  }
  return null;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  messages: [],
  conversations: [],
  activeConversationId: null,
  isLoading: false,
  isStreaming: false,
  streamingText: '',
  abortController: null,
  error: null,
  lastUserInput: '',
  currentProjectId: null,
  pendingApproval: null,

  sendMessage: (text: string) => {
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    const messages = [...get().messages, userMessage];
    set({ messages });
    schedulePersist(get().activeConversationId, messages);
  },

  clearChat: () => {
    const { abortController, activeConversationId } = get();
    if (abortController) {
      abortController.abort();
    }
    cancelApproval();
    set({
      messages: [],
      isLoading: false,
      isStreaming: false,
      streamingText: '',
      abortController: null,
      error: null,
      lastUserInput: '',
      pendingApproval: null,
    });
    if (activeConversationId != null) {
      void window.electronAPI.conversation
        .replaceMessages(activeConversationId, [])
        .catch((err) => {
          console.error('[chatStore] clearChat failed:', err);
        });
    }
  },

  abortGeneration: () => {
    const { abortController } = get();
    if (abortController) {
      abortController.abort();
    }
    cancelApproval();
    set({
      isStreaming: false,
      isLoading: false,
      abortController: null,
    });
  },

  addMessage: (msg: Message) => {
    const messages = [...get().messages, msg];
    set({ messages });
    schedulePersist(get().activeConversationId, messages);
  },

  setStreamingText: (text: string) => {
    set({ streamingText: text });
  },

  appendStreamText: (delta: string) => {
    set((state) => ({ streamingText: state.streamingText + delta }));
  },

  setError: (err: string) => {
    set({ error: err, isLoading: false, isStreaming: false });
    schedulePersist(get().activeConversationId, get().messages);
  },

  clearError: () => {
    set({ error: null });
  },

  setLastUserInput: (text: string) => {
    set({ lastUserInput: text });
  },

  popLastUserInput: () => {
    const { lastUserInput } = get();
    set({ lastUserInput: '' });
    return lastUserInput;
  },

  loadHistory: async (projectId: number) => {
    try {
      const convRows = await window.electronAPI.conversation.list(projectId);
      const conversations = convRows.map(parseConversationRow);

      let activeConversationId: number | null;
      let messages: Message[] = [];

      if (conversations.length > 0) {
        activeConversationId = conversations[0].id;
        const msgRows = await window.electronAPI.conversation.getMessages(activeConversationId);
        messages = msgRows.map(parseMessageRow).filter((m): m is Message => m !== null);
      } else {
        const convTitle = i18n.t('chat.defaultConversationTitle');
        const newId = await window.electronAPI.conversation.create(projectId, convTitle);
        activeConversationId = newId;
        const newConv: Conversation = {
          id: newId,
          projectId,
          title: convTitle,
          sortOrder: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        conversations.push(newConv);
      }

      set({
        messages,
        conversations,
        activeConversationId,
        currentProjectId: projectId,
        error: null,
      });
    } catch (err) {
      console.error('[chatStore] loadHistory failed:', err);
      set({ currentProjectId: projectId });
    }
  },

  loadConversations: async (projectId: number) => {
    try {
      const convRows = await window.electronAPI.conversation.list(projectId);
      const conversations = convRows.map(parseConversationRow);
      set({ conversations, currentProjectId: projectId });
    } catch (err) {
      console.error('[chatStore] loadConversations failed:', err);
    }
  },

  createConversation: async (title?: string) => {
    const { currentProjectId, abortController } = get();
    if (currentProjectId == null) return;

    if (abortController) {
      abortController.abort();
    }
    cancelApproval();

    const convTitle = title || i18n.t('chat.defaultConversationTitle');
    try {
      const newId = await window.electronAPI.conversation.create(currentProjectId, convTitle);
      const convRows = await window.electronAPI.conversation.list(currentProjectId);
      const conversations = convRows.map(parseConversationRow);
      set({
        conversations,
        activeConversationId: newId,
        messages: [],
        isLoading: false,
        isStreaming: false,
        streamingText: '',
        abortController: null,
        error: null,
        lastUserInput: '',
        pendingApproval: null,
      });
    } catch (err) {
      console.error('[chatStore] createConversation failed:', err);
    }
  },

  switchConversation: async (conversationId: number) => {
    const { abortController } = get();
    if (abortController) {
      abortController.abort();
    }
    cancelApproval();

    try {
      const msgRows = await window.electronAPI.conversation.getMessages(conversationId);
      const messages = msgRows.map(parseMessageRow).filter((m): m is Message => m !== null);
      set({
        activeConversationId: conversationId,
        messages,
        isLoading: false,
        isStreaming: false,
        streamingText: '',
        abortController: null,
        error: null,
        lastUserInput: '',
        pendingApproval: null,
      });
    } catch (err) {
      console.error('[chatStore] switchConversation failed:', err);
    }
  },

  renameConversation: async (conversationId: number, title: string) => {
    try {
      await window.electronAPI.conversation.rename(conversationId, title);
      const conversations = get().conversations.map((c) =>
        c.id === conversationId ? { ...c, title } : c
      );
      set({ conversations });
    } catch (err) {
      console.error('[chatStore] renameConversation failed:', err);
    }
  },

  deleteConversation: async (conversationId: number) => {
    const { currentProjectId, activeConversationId } = get();
    if (currentProjectId == null) return;

    try {
      await window.electronAPI.conversation.delete(conversationId);
      const convRows = await window.electronAPI.conversation.list(currentProjectId);
      const conversations = convRows.map(parseConversationRow);

      if (activeConversationId === conversationId) {
        if (conversations.length > 0) {
          const nextId = conversations[0].id;
          const msgRows = await window.electronAPI.conversation.getMessages(nextId);
          const messages = msgRows.map(parseMessageRow).filter((m): m is Message => m !== null);
          set({
            conversations,
            activeConversationId: nextId,
            messages,
            abortController: null,
            pendingApproval: null,
            error: null,
          });
        } else {
          const convTitle = i18n.t('chat.defaultConversationTitle');
          const newId = await window.electronAPI.conversation.create(currentProjectId, convTitle);
          const newConv: Conversation = {
            id: newId,
            projectId: currentProjectId,
            title: convTitle,
            sortOrder: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          set({
            conversations: [newConv],
            activeConversationId: newId,
            messages: [],
            abortController: null,
            pendingApproval: null,
            error: null,
          });
        }
      } else {
        set({ conversations });
      }
    } catch (err) {
      console.error('[chatStore] deleteConversation failed:', err);
    }
  },

  requestPersist: () => {
    const { activeConversationId, messages } = get();
    schedulePersist(activeConversationId, messages);
  },

  setPendingApproval: (req: ApprovalRequest | null) => {
    set({ pendingApproval: req });
  },
}));
