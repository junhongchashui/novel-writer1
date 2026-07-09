import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Input, Layout, Space, Tooltip, Typography, List, Card } from 'antd';
import {
  ArrowLeftOutlined,
  SearchOutlined,
  SaveOutlined,
  SettingOutlined,
  UndoOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import { useProjectStore } from '../stores/projectStore';
import { useEditorStore } from '../stores/editorStore';
import { ModeSwitch } from '../components/common/ModeSwitch';
import { WordCount } from '../components/common/WordCount';
import { useSearch } from '../hooks/useSearch';

const { Header } = Layout;
const { Text, Title } = Typography;

export const TopBar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currentProject = useProjectStore((s) => s.currentProject);
  const closeProject = useProjectStore((s) => s.closeProject);
  const selectChapter = useProjectStore((s) => s.selectChapter);
  const totalWordCount = useEditorStore((s) => s.totalWordCount);
  const mode = useEditorStore((s) => s.mode);
  const setMode = useEditorStore((s) => s.setMode);
  const isDirty = useEditorStore((s) => s.isDirty);
  const markSaved = useEditorStore((s) => s.markSaved);
  const historyIndex = useEditorStore((s) => s.historyIndex);
  const historyLength = useEditorStore((s) => s.history.length);
  const undoAction = useEditorStore((s) => s.undo);
  const redoAction = useEditorStore((s) => s.redo);
  const { query, results, isSearching, setQuery, search, clearSearch } = useSearch();

  const [searchVisible, setSearchVisible] = useState(false);
  const searchInputRef = useRef<any>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < historyLength - 1;

  const handleBack = useCallback(async () => {
    const state = useProjectStore.getState();
    const editorState = useEditorStore.getState();
    if (state.currentChapterId && editorState.isDirty) {
      try {
        await window.electronAPI.chapter.update(state.currentChapterId, {
          content: editorState.editorContent,
        });
        markSaved();
        // 刷新章节列表，使字数统计与存储一致
        await state.loadChapters();
      } catch (err) {
        console.error('保存失败:', err);
      }
    }
    closeProject();
    navigate('/');
  }, [closeProject, navigate, markSaved]);

  const handleSave = useCallback(async () => {
    const state = useProjectStore.getState();
    const editorState = useEditorStore.getState();
    if (state.currentChapterId && state.currentProject) {
      try {
        await window.electronAPI.chapter.update(state.currentChapterId, {
          content: editorState.editorContent,
        });
        markSaved();
        // 刷新章节列表，使字数统计与存储一致
        // loadChapters 会更新 chapters 数组中的 word_count，
        // EditorPanel 的 useEffect 会据此重新计算 totalWordCount。
        await state.loadChapters();
      } catch (err) {
        console.error('保存失败:', err);
      }
    }
  }, [markSaved]);

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        search();
      }
      if (e.key === 'Escape') {
        setSearchVisible(false);
        clearSearch();
      }
    },
    [search, clearSearch]
  );

  const handleSearchResultClick = useCallback(
    (chapterId: number) => {
      selectChapter(chapterId);
      setSearchVisible(false);
      clearSearch();
    },
    [selectChapter, clearSearch]
  );

  const handleUndo = useCallback(() => {
    const content = undoAction();
    if (content !== null) {
      useEditorStore.getState().markDirty();
    }
  }, [undoAction]);

  const handleRedo = useCallback(() => {
    const content = redoAction();
    if (content !== null) {
      useEditorStore.getState().markDirty();
    }
  }, [redoAction]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setSearchVisible(true);
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !isInput) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z')) && !isInput) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleSave, handleUndo, handleRedo]);

  return (
    <Header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        padding: '0 16px',
        height: 48,
        lineHeight: '48px',
      }}
    >
      <Space style={{ flex: '0 0 auto' }}>
        <Tooltip title={t('common.back')}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={handleBack}
          />
        </Tooltip>
        <Text strong style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {currentProject?.name ?? t('editor.notOpened')}
        </Text>
      </Space>

      <Space style={{ flex: '1 1 auto', justifyContent: 'center' }}>
        <ModeSwitch mode={mode} onChange={setMode} />
        <div style={{ position: 'relative' }}>
          {searchVisible ? (
            <Input
              ref={searchInputRef}
              prefix={<SearchOutlined />}
              placeholder={t('editor.searchChapter')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              style={{ width: 240 }}
              allowClear
              onBlur={() => {
                if (!query && !results.length) {
                  setSearchVisible(false);
                }
              }}
            />
          ) : (
            <Tooltip title={t('editor.searchShortcut')}>
              <Button
                type="text"
                icon={<SearchOutlined />}
                onClick={() => {
                  setSearchVisible(true);
                  setTimeout(() => searchInputRef.current?.focus(), 100);
                }}
              />
            </Tooltip>
          )}
          {searchVisible && results.length > 0 && (
            <Card
              size="small"
              style={{
                position: 'absolute',
                top: 40,
                left: 0,
                width: 320,
                maxHeight: 300,
                overflow: 'auto',
                zIndex: 1050,
                boxShadow: '0 3px 6px -4px rgba(0,0,0,0.12)',
              }}
              bodyStyle={{ padding: 0 }}
            >
              <List
                size="small"
                loading={isSearching}
                dataSource={results.slice(0, 20)}
                renderItem={(item) => (
                  <List.Item
                    style={{ padding: '4px 12px', cursor: 'pointer' }}
                    onClick={() => handleSearchResultClick(item.chapterId)}
                  >
                    <div>
                      <Text strong style={{ fontSize: 12 }}>
                        {item.chapterTitle}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 11, marginLeft: 8 }}>
                        {item.volumeTitle}
                      </Text>
                      <div>
                        <Text
                          type="secondary"
                          style={{ fontSize: 11 }}
                          ellipsis
                        >
                          {t('editor.line', { line: item.lineNumber })}: ...{item.snippet}...
                        </Text>
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            </Card>
          )}
        </div>
      </Space>

      <Space style={{ flex: '0 0 auto' }}>
        <Tooltip title={t('editor.undo')}>
          <Button
            type="text"
            size="small"
            icon={<UndoOutlined />}
            onClick={handleUndo}
            disabled={!canUndo}
          />
        </Tooltip>
        <Tooltip title={t('editor.redo')}>
          <Button
            type="text"
            size="small"
            icon={<RedoOutlined />}
            onClick={handleRedo}
            disabled={!canRedo}
          />
        </Tooltip>
        <WordCount count={totalWordCount} />
        <Tooltip title={isDirty ? t('editor.unsavedChanges') : t('common.save')}>
          <Button
            type={isDirty ? 'primary' : 'default'}
            size="small"
            icon={<SaveOutlined />}
            onClick={handleSave}
          >
            {t('common.save')}
          </Button>
        </Tooltip>
        <Tooltip title={t('common.settings')}>
          <Button
            type="text"
            size="small"
            icon={<SettingOutlined />}
            onClick={() => navigate('/settings')}
          />
        </Tooltip>
      </Space>
    </Header>
  );
};
