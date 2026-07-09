import { useCallback, useEffect } from 'react';
import { useEditorStore } from '../stores/editorStore';

interface UseUndoRedoReturn {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  pushHistory: (htmlContent: string) => void;
}

export function useUndoRedo(): UseUndoRedoReturn {
  const canUndo = useEditorStore((s) => s.historyIndex > 0);
  const canRedo = useEditorStore(
    (s) => s.historyIndex < s.history.length - 1,
  );

  const undo = useCallback(() => {
    useEditorStore.getState().undo();
  }, []);

  const redo = useCallback(() => {
    useEditorStore.getState().redo();
  }, []);

  const pushHistory = useCallback((htmlContent: string) => {
    useEditorStore.getState().pushHistory(htmlContent);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.metaKey && e.key === 'z') {
        e.preventDefault();
        undo();
      }

      if (e.ctrlKey && !e.metaKey && e.key === 'y') {
        e.preventDefault();
        redo();
      }

      if (e.ctrlKey && e.shiftKey && e.key === 'Z') {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo]);

  return { undo, redo, canUndo, canRedo, pushHistory };
}
