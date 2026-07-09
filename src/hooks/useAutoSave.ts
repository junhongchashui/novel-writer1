import { useEffect, useRef } from 'react';
import { useEditorStore } from '../stores/editorStore';
import { useProjectStore } from '../stores/projectStore';
import { countChineseWords } from '../utils/format';

const AUTO_SAVE_DELAY = 1000;
// 自动保存后刷新章节列表的最小间隔，避免频繁刷新
const RELOAD_THROTTLE_MS = 3000;

export function useAutoSave(projectId: number, chapterId: number | null): void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastReloadRef = useRef<number>(0);
  const prevChapterIdRef = useRef<number | null>(chapterId);

  // chapterId 变为 null 时，若当前有未保存内容则先保存，然后重置 isDirty
  useEffect(() => {
    const prevId = prevChapterIdRef.current;
    prevChapterIdRef.current = chapterId;

    if (prevId !== null && chapterId === null) {
      const state = useEditorStore.getState();
      if (state.isDirty && prevId) {
        const content = state.editorContent;
        window.electronAPI.chapter.update(prevId, { content })
          .catch((err) => console.error('useAutoSave: chapter unload save failed:', err));
      }
      useEditorStore.getState().markSaved();
    }
  }, [chapterId]);

  useEffect(() => {
    const unsubscribe = useEditorStore.subscribe((state) => {
      if (!state.isDirty) {
        return;
      }

      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(async () => {
        if (!chapterId) {
          return;
        }

        try {
          const content = useEditorStore.getState().editorContent;
          await window.electronAPI.chapter.update(chapterId, { content });
          useEditorStore.getState().markSaved();

          // 乐观更新当前章节在 store 中的字数，避免总字数显示滞后
          const words = countChineseWords(content);
          const projectState = useProjectStore.getState();
          const updatedChapters = projectState.chapters.map((ch) =>
            ch.id === chapterId ? { ...ch, word_count: words } : ch
          );
          useProjectStore.setState({ chapters: updatedChapters });

          // 节流地拉取一次完整章节列表，保证与服务端一致
          const now = Date.now();
          if (now - lastReloadRef.current > RELOAD_THROTTLE_MS) {
            lastReloadRef.current = now;
            void projectState.loadChapters();
          }
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : String(err);
          useEditorStore.getState().markDirty();
          console.error('useAutoSave: failed to save chapter', message);
        }
      }, AUTO_SAVE_DELAY);
    });

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      unsubscribe();
    };
  }, [projectId, chapterId]);
}
