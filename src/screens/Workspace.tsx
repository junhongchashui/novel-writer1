import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { TopBar } from '../panels/TopBar';
import { OutlinePanel } from '../panels/OutlinePanel';
import { EditorPanel } from '../panels/EditorPanel';
import { ChatPanel } from '../panels/ChatPanel';
import { useProjectStore } from '../stores/projectStore';
import { useEditorStore } from '../stores/editorStore';
import { useChatStore } from '../stores/chatStore';
import { useKeyboard } from '../hooks/useKeyboard';
import { useAutoSave } from '../hooks/useAutoSave';

const { Text } = Typography;

const TOPBAR_HEIGHT = 48;
const OUTLINE_MIN_WIDTH = 180;
const OUTLINE_DEFAULT_WIDTH = 240;
const OUTLINE_MAX_WIDTH = 480;
const CHAT_MIN_WIDTH = 280;
const CHAT_DEFAULT_WIDTH = 360;
const CHAT_MAX_WIDTH = 600;

export const Workspace: React.FC = () => {
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId: string }>();
  const numericProjectId = projectId ? parseInt(projectId, 10) : null;

  const openProject = useProjectStore((s) => s.openProject);
  const currentProject = useProjectStore((s) => s.currentProject);
  const currentChapterId = useProjectStore((s) => s.currentChapterId);
  const selectChapter = useProjectStore((s) => s.selectChapter);

  const [outlineWidth, setOutlineWidth] = useState(OUTLINE_DEFAULT_WIDTH);
  const [chatWidth, setChatWidth] = useState(CHAT_DEFAULT_WIDTH);
  const [resizing, setResizing] = useState<'outline' | 'chat' | null>(null);

  const resizeStartRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const effectiveProjectId = numericProjectId ?? currentProject?.id ?? 0;
  useAutoSave(effectiveProjectId, currentChapterId);

  useEffect(() => {
    if (numericProjectId && currentProject?.id !== numericProjectId) {
      openProject(numericProjectId);
    }
  }, [numericProjectId, openProject, currentProject?.id]);

  // 项目打开后加载对应的聊天历史
  useEffect(() => {
    if (currentProject?.id != null) {
      void useChatStore.getState().loadHistory(currentProject.id);
    }
  }, [currentProject?.id]);

  const handleSelectChapter = useCallback(
    (id: number) => {
      const state = useProjectStore.getState();
      const editorState = useEditorStore.getState();
      const prevChapterId = state.currentChapterId;
      if (prevChapterId !== null && prevChapterId !== id && editorState.isDirty) {
        window.electronAPI.chapter.update(prevChapterId, { content: editorState.editorContent });
        useEditorStore.getState().markSaved();
      }
      selectChapter(id);
    },
    [selectChapter]
  );

  useKeyboard([
    {
      key: 'n',
      ctrl: true,
      handler: () => {
        const state = useProjectStore.getState();
        if (state.currentProject && state.volumes.length > 0) {
          state.createChapter(state.volumes[0].id, t('outline.defaultChapterName'));
        }
      },
    },
    {
      key: 'Tab',
      ctrl: true,
      handler: () => {
        const state = useProjectStore.getState();
        const chapters = state.chapters;
        const cid = state.currentChapterId;
        if (!chapters.length || !cid) return;
        const idx = chapters.findIndex((ch) => ch.id === cid);
        if (idx === -1) return;
        const nextIdx = (idx + 1) % chapters.length;
        handleSelectChapter(chapters[nextIdx].id);
      },
    },
  ]);

  const handleMouseDownOutline = useCallback((e: React.MouseEvent) => {
    setResizing('outline');
    resizeStartRef.current = { startX: e.clientX, startWidth: outlineWidth };
    e.preventDefault();
  }, [outlineWidth]);

  const handleMouseDownChat = useCallback((e: React.MouseEvent) => {
    setResizing('chat');
    resizeStartRef.current = { startX: e.clientX, startWidth: chatWidth };
    e.preventDefault();
  }, [chatWidth]);

  useEffect(() => {
    if (!resizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!resizeStartRef.current) return;
      const delta = e.clientX - resizeStartRef.current.startX;

      if (resizing === 'outline') {
        const newWidth = Math.min(OUTLINE_MAX_WIDTH, Math.max(OUTLINE_MIN_WIDTH, resizeStartRef.current.startWidth + delta));
        setOutlineWidth(newWidth);
      } else if (resizing === 'chat') {
        const newWidth = Math.min(CHAT_MAX_WIDTH, Math.max(CHAT_MIN_WIDTH, resizeStartRef.current.startWidth - delta));
        setChatWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setResizing(null);
      resizeStartRef.current = null;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizing]);

  if (!currentProject && !numericProjectId) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <Text type="secondary">{t('editor.notOpened')}</Text>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <div style={{ height: TOPBAR_HEIGHT, flexShrink: 0 }}>
        <TopBar />
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{ width: outlineWidth, flexShrink: 0, overflow: 'hidden' }}>
          <OutlinePanel />
        </div>

        <div
          onMouseDown={handleMouseDownOutline}
          style={{
            width: 4,
            cursor: 'col-resize',
            background: resizing === 'outline' ? '#1677ff' : '#f0f0f0',
            flexShrink: 0,
            transition: resizing === 'outline' ? 'none' : 'background 0.2s',
          }}
        />

        <div style={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
          <EditorPanel />
        </div>

        <div
          onMouseDown={handleMouseDownChat}
          style={{
            width: 4,
            cursor: 'col-resize',
            background: resizing === 'chat' ? '#1677ff' : '#f0f0f0',
            flexShrink: 0,
            transition: resizing === 'chat' ? 'none' : 'background 0.2s',
          }}
        />

        <div style={{ width: chatWidth, flexShrink: 0, overflow: 'hidden' }}>
          <ChatPanel />
        </div>
      </div>
    </div>
  );
};
