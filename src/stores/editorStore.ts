import { create } from 'zustand';

export type AgentMode = 'plan' | 'creative' | 'sop';

const MAX_HISTORY = 50;

interface EditorState {
  editorContent: string;
  externalContent: string | null;
  isLoading: boolean;
  isDirty: boolean;
  cursorPosition: { line: number; column: number };
  mode: AgentMode;
  wordCount: number;
  totalWordCount: number;
  history: string[];
  historyIndex: number;

  setContent: (html: string) => void;
  setExternalContent: (html: string) => void;
  clearExternalContent: () => void;
  markDirty: () => void;
  markSaved: () => void;
  setCursor: (line: number, column: number) => void;
  setMode: (mode: AgentMode) => void;
  toggleMode: () => void;
  pushHistory: (htmlContent: string) => void;
  undo: () => string | null;
  redo: () => string | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  setWordCount: (num: number) => void;
  setTotalWordCount: (num: number) => void;
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  editorContent: '',
  externalContent: null,
  isLoading: false,
  isDirty: false,
  cursorPosition: { line: 1, column: 1 },
  mode: 'creative',
  wordCount: 0,
  totalWordCount: 0,
  history: [''],
  historyIndex: 0,

  setContent: (html: string) => {
    set({ editorContent: html });
  },

  setExternalContent: (html: string) => {
    set({ editorContent: html, externalContent: html });
  },

  clearExternalContent: () => {
    set({ externalContent: null });
  },

  markDirty: () => {
    set({ isDirty: true });
  },

  markSaved: () => {
    set({ isDirty: false });
  },

  setCursor: (line: number, column: number) => {
    set({ cursorPosition: { line, column } });
  },

  setMode: (mode: AgentMode) => {
    set({ mode });
  },

  toggleMode: () => {
    set((state) => ({
      mode: state.mode === 'plan' ? 'creative' : 'plan',
    }));
  },

  pushHistory: (htmlContent: string) => {
    set((state) => {
      const past = state.history.slice(0, state.historyIndex + 1);
      let next = [...past, htmlContent];
      if (next.length > MAX_HISTORY) {
        next = next.slice(next.length - MAX_HISTORY);
      }
      return {
        history: next,
        historyIndex: next.length - 1,
      };
    });
  },

  undo: () => {
    const { historyIndex, history } = get();
    if (historyIndex <= 0) return null;
    const nextIndex = historyIndex - 1;
    const content = history[nextIndex];
    set({ historyIndex: nextIndex, editorContent: content, externalContent: content });
    return content;
  },

  redo: () => {
    const { historyIndex, history } = get();
    if (historyIndex >= history.length - 1) return null;
    const nextIndex = historyIndex + 1;
    const content = history[nextIndex];
    set({ historyIndex: nextIndex, editorContent: content, externalContent: content });
    return content;
  },

  canUndo: () => {
    return get().historyIndex > 0;
  },

  canRedo: () => {
    return get().historyIndex < get().history.length - 1;
  },

  setWordCount: (num: number) => {
    set({ wordCount: num });
  },

  setTotalWordCount: (num: number) => {
    set({ totalWordCount: num });
  },
}));
