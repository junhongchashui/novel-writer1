import React, { useCallback, useEffect, useRef, useMemo } from 'react';
import { Button, Dropdown, Space, Tooltip, Typography } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import Heading from '@tiptap/extension-heading';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import Blockquote from '@tiptap/extension-blockquote';
import Placeholder from '@tiptap/extension-placeholder';
import History from '@tiptap/extension-history';
import { useEditorStore } from '../stores/editorStore';
import { useProjectStore } from '../stores/projectStore';
import { debounce } from '../utils/debounce';
import { countChineseWords, formatWordCount } from '../utils/format';
import { markdownToHtml } from '../utils/markdownToHtml';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;

const HEADING_LEVELS = [
  { level: 1, label: 'H1' },
  { level: 2, label: 'H2' },
  { level: 3, label: 'H3' },
] as const;

const HISTORY_DEBOUNCE_MS = 3000;

interface CursorPosition {
  line: number;
  column: number;
}

function getCursorPosition(editor: { state: { selection: { from: number }; doc: any } }): CursorPosition {
  try {
    const { from } = editor.state.selection;
    const textBefore = editor.state.doc.textBetween(0, from, '\n', '\n');
    const line = textBefore.split('\n').length;
    const lastNewline = textBefore.lastIndexOf('\n');
    const column = lastNewline === -1 ? from : from - (lastNewline + 1) + 1;
    return { line, column };
  } catch {
    return { line: 1, column: 1 };
  }
}

export const EditorPanel: React.FC = () => {
  const { t } = useTranslation();
  const currentChapterId = useProjectStore((s) => s.currentChapterId);
  const chapters = useProjectStore((s) => s.chapters);
  const externalContent = useEditorStore((s) => s.externalContent);
  const clearExternalContent = useEditorStore((s) => s.clearExternalContent);
  const setContent = useEditorStore((s) => s.setContent);
  const markDirty = useEditorStore((s) => s.markDirty);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const setCursor = useEditorStore((s) => s.setCursor);
  const setWordCount = useEditorStore((s) => s.setWordCount);
  const setTotalWordCount = useEditorStore((s) => s.setTotalWordCount);
  const wordCount = useEditorStore((s) => s.wordCount);
  const cursorPosition = useEditorStore((s) => s.cursorPosition);
  const loadChapters = useProjectStore((s) => s.loadChapters);

  const prevChapterIdRef = useRef<number | null>(null);
  const lastLoadedContentRef = useRef<string>('');
  const isInternalChangeRef = useRef(false);

  const debouncedPushHistory = useRef(
    debounce((html: string) => {
      pushHistory(html);
    }, HISTORY_DEBOUNCE_MS)
  ).current;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      Bold,
      Italic,
      Heading.configure({ levels: [1, 2, 3] }),
      BulletList,
      OrderedList,
      Blockquote,
      Placeholder.configure({ placeholder: t('editor.startWriting') }),
      History,
    ],
    content: '',
    onUpdate: ({ editor: ed }) => {
      if (isInternalChangeRef.current) return;

      const html = ed.getHTML();
      setContent(html);
      markDirty();

      const plainText = ed.getText();
      const words = countChineseWords(plainText);
      setWordCount(words);

      debouncedPushHistory(html);

      const cursor = getCursorPosition(ed);
      setCursor(cursor.line, cursor.column);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      const cursor = getCursorPosition(ed);
      setCursor(cursor.line, cursor.column);
    },
  });

  useEffect(() => {
    if (!editor) return;

    if (currentChapterId === null) {
      prevChapterIdRef.current = null;
      lastLoadedContentRef.current = '';
      isInternalChangeRef.current = true;
      editor.commands.clearContent();
      setContent('');
      setWordCount(0);
      isInternalChangeRef.current = false;
      return;
    }

    const chapter = chapters.find((ch) => ch.id === currentChapterId);
    if (!chapter) return;

    const chapterContent = chapter.content || '';

    // 章节切换 → 始终重新加载
    if (currentChapterId !== prevChapterIdRef.current) {
      isInternalChangeRef.current = true;
      const htmlContent = markdownToHtml(chapterContent);
      editor.commands.setContent(htmlContent);
      setContent(htmlContent);
      setWordCount(chapter.word_count || 0);
      isInternalChangeRef.current = false;
      lastLoadedContentRef.current = htmlContent;
      prevChapterIdRef.current = currentChapterId;
      return;
    }

    // 同一章节但内容变化（如 AI 写入）→ 检测并重新加载
    const newHtml = markdownToHtml(chapterContent);
    // 内容与上次加载一致 → 无需操作（避免用户输入触发的 chapters 引用变化）
    if (newHtml === lastLoadedContentRef.current) return;
    // 内容与编辑器当前一致（用户输入并自动保存）→ 仅同步 ref，不重载
    if (newHtml === editor.getHTML()) {
      lastLoadedContentRef.current = newHtml;
      return;
    }

    // 外部内容变化（AI 写入 Markdown 等）→ 重新加载并转换格式
    isInternalChangeRef.current = true;
    editor.commands.setContent(newHtml);
    setContent(newHtml);
    setWordCount(chapter.word_count || 0);
    isInternalChangeRef.current = false;
    lastLoadedContentRef.current = newHtml;
  }, [currentChapterId, chapters, editor, setContent, setWordCount]);

  // 同步 externalContent（来自撤销/重做）到 TipTap 编辑器
  useEffect(() => {
    if (!editor || externalContent === null) return;
    if (editor.getHTML() === externalContent) {
      clearExternalContent();
      return;
    }
    isInternalChangeRef.current = true;
    editor.commands.setContent(externalContent);
    const plainText = editor.getText();
    setWordCount(countChineseWords(plainText));
    isInternalChangeRef.current = false;
    clearExternalContent();
  }, [externalContent, editor, clearExternalContent, setWordCount]);

  useEffect(() => {
    if (!chapters.length) return;
    const total = chapters.reduce((sum, ch) => sum + (ch.word_count || 0), 0);
    setTotalWordCount(total);
  }, [chapters, setTotalWordCount]);

  useEffect(() => {
    return () => {
      debouncedPushHistory.cancel();
    };
  }, [debouncedPushHistory]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        editor?.chain().focus().toggleBold().run();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
        e.preventDefault();
        editor?.chain().focus().toggleItalic().run();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [editor]);

  const handleToolbarBold = useCallback(() => {
    editor?.chain().focus().toggleBold().run();
  }, [editor]);

  const handleToolbarItalic = useCallback(() => {
    editor?.chain().focus().toggleItalic().run();
  }, [editor]);

  const handleToolbarHeading = useCallback(
    (level: 1 | 2 | 3) => {
      editor?.chain().focus().toggleHeading({ level }).run();
    },
    [editor]
  );

  const handleToolbarBulletList = useCallback(() => {
    editor?.chain().focus().toggleBulletList().run();
  }, [editor]);

  const handleToolbarQuote = useCallback(() => {
    editor?.chain().focus().toggleBlockquote().run();
  }, [editor]);

  const contextMenuItems = useMemo(
    () => [
      {
        key: 'copy',
        label: t('editor.copy'),
        onClick: async () => {
          try {
            const selection = window.getSelection()?.toString();
            if (selection) {
              await navigator.clipboard.writeText(selection);
            }
          } catch {
            // fallback: let the browser handle it
          }
        },
      },
      {
        key: 'cut',
        label: t('editor.cut'),
        onClick: async () => {
          try {
            const selection = window.getSelection()?.toString();
            if (selection) {
              await navigator.clipboard.writeText(selection);
              editor?.chain().focus().deleteSelection().run();
            }
          } catch {
            // browser fallback
          }
        },
      },
      {
        key: 'paste',
        label: t('editor.paste'),
        onClick: async () => {
          try {
            const text = await navigator.clipboard.readText();
            editor?.chain().focus().insertContent(text).run();
          } catch {
            // clipboard not available
          }
        },
      },
      {
        key: 'delete',
        label: t('common.delete'),
        onClick: () => {
          editor?.chain().focus().deleteSelection().run();
        },
      },
      { type: 'divider' as const },
      {
        key: 'selectAll',
        label: t('editor.selectAll'),
        onClick: () => {
          editor?.chain().focus().selectAll().run();
        },
      },
    ],
    [editor, t]
  );

  const currentChapter = useMemo(
    () => chapters.find((ch) => ch.id === currentChapterId),
    [chapters, currentChapterId]
  );

  const headingMenuItems = useMemo(
    () =>
      HEADING_LEVELS.map((h) => ({
        key: `h${h.level}`,
        label: t('editor.headingLevel', { level: h.level }),
        onClick: () => handleToolbarHeading(h.level),
      })),
    [handleToolbarHeading, t]
  );

  if (!editor) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Text type="secondary">{t('editor.loading')}</Text>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#fff',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 12px',
          borderBottom: '1px solid #f0f0f0',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Space size={2}>
          <Tooltip title={t('editor.boldTooltip')}>
            <Button
              type={editor.isActive('bold') ? 'primary' : 'text'}
              size="small"
              icon={<BoldOutlined />}
              onClick={handleToolbarBold}
            />
          </Tooltip>
          <Tooltip title={t('editor.italicTooltip')}>
            <Button
              type={editor.isActive('italic') ? 'primary' : 'text'}
              size="small"
              icon={<ItalicOutlined />}
              onClick={handleToolbarItalic}
            />
          </Tooltip>
          <Dropdown menu={{ items: headingMenuItems }} trigger={['click']}>
            <Button type="text" size="small">
              <MenuOutlined />
              <span style={{ marginLeft: 4, fontSize: 12 }}>
                {editor.isActive('heading', { level: 1 })
                  ? 'H1'
                  : editor.isActive('heading', { level: 2 })
                    ? 'H2'
                    : editor.isActive('heading', { level: 3 })
                      ? 'H3'
                      : t('editor.bodyText')}
              </span>
            </Button>
          </Dropdown>
          <Tooltip title={t('editor.bulletList')}>
            <Button
              type={editor.isActive('bulletList') ? 'primary' : 'text'}
              size="small"
              icon={<UnorderedListOutlined />}
              onClick={handleToolbarBulletList}
            />
          </Tooltip>
          <Tooltip title={t('editor.blockquote')}>
            <Button
              type={editor.isActive('blockquote') ? 'primary' : 'text'}
              size="small"
              icon={<span style={{ fontSize: 14, fontWeight: 'bold' }}>"</span>}
              onClick={handleToolbarQuote}
            />
          </Tooltip>
        </Space>
      </div>

      <Dropdown menu={{ items: contextMenuItems }} trigger={['contextMenu']}>
        <div
          style={{
            flex: 1,
            overflow: 'auto',
            padding: '16px 24px',
          }}
        >
          <style>{`
            .ProseMirror {
              outline: none;
              min-height: 100%;
              font-size: 15px;
              line-height: 1.8;
            }
            .ProseMirror p.is-editor-empty:first-child::before {
              content: attr(data-placeholder);
              float: left;
              color: #bfbfbf;
              pointer-events: none;
              height: 0;
            }
            .ProseMirror h1 { font-size: 24px; margin: 16px 0 8px; }
            .ProseMirror h2 { font-size: 20px; margin: 14px 0 6px; }
            .ProseMirror h3 { font-size: 18px; margin: 12px 0 4px; }
            .ProseMirror blockquote {
              border-left: 3px solid #d9d9d9;
              padding-left: 12px;
              color: #666;
              margin: 8px 0;
            }
            .ProseMirror ul, .ProseMirror ol { padding-left: 24px; }
          `}</style>
          <EditorContent editor={editor} />
        </div>
      </Dropdown>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 16px',
          borderTop: '1px solid #f0f0f0',
          background: '#fafafa',
        }}
      >
        <Space size={16}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('editor.totalWords')}: {chapters.reduce((sum, ch) => sum + (ch.word_count || 0), 0)}
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('editor.currentChapter')}: {formatWordCount(wordCount)}
          </Text>
        </Space>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {t('editor.lineColumn', { line: cursorPosition.line, column: cursorPosition.column })}
        </Text>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {currentChapter?.title ?? t('editor.noChapterSelected')}
        </Text>
      </div>
    </div>
  );
};
