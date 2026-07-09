import { useCallback } from 'react';
import { useEditorStore } from '../stores/editorStore';
import { useProjectStore } from '../stores/projectStore';
import { useChatStore } from '../stores/chatStore';
import { runAgent } from '../services/agent/runAgent';
import { toolRegistry } from '../tools/toolConfig';
import type { AgentContext } from '../types/tool';

interface UseAgentReturn {
  sendMessage: (text: string) => Promise<void>;
  abortGeneration: () => void;
}

export function useAgent(): UseAgentReturn {
  const sendMessage = useCallback(async (text: string) => {
    const editorState = useEditorStore.getState();
    const projectState = useProjectStore.getState();

    if (!projectState.currentProject) return;

    const abortController = new AbortController();

    const context: AgentContext = {
      mode: editorState.mode,
      projectId: projectState.currentProject.id,
      chapterId: projectState.currentChapterId,
      chapters: projectState.chapters,
      volumes: projectState.volumes,
      currentVolumeId: projectState.currentChapterId
        ? projectState.chapters.find((c) => c.id === projectState.currentChapterId)?.volume_id ?? null
        : null,
      systemPrompt: '',
      abortController,
    };

    await runAgent(text, context, toolRegistry);
  }, []);

  const abortGeneration = useCallback(() => {
    useChatStore.getState().abortGeneration();
  }, []);

  return { sendMessage, abortGeneration };
}
