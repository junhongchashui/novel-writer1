import React, { useEffect, useRef } from 'react';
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
import type { Editor } from '@tiptap/react';
import { useTranslation } from 'react-i18next';
import { markdownToHtml } from '../../utils/markdownToHtml';

interface TipTapEditorProps {
  content: string;
  onUpdate: (html: string) => void;
  onCursorChange: (line: number, col: number) => void;
  onReady: (editor: Editor) => void;
}

export const TipTapEditor: React.FC<TipTapEditorProps> = ({
  content,
  onUpdate,
  onCursorChange,
  onReady,
}) => {
  const { t } = useTranslation();
  const isInternalChangeRef = useRef(false);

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
      History.configure({
        depth: 50,
      }),
    ],
    content: '',
    onUpdate: ({ editor: ed }) => {
      if (isInternalChangeRef.current) return;

      const html = ed.getHTML();
      onUpdate(html);

      const { from } = ed.state.selection;
      const pos = ed.state.doc.resolve(from);
      const line = pos.index(0) + 1;
      const lineStart = ed.state.doc.resolve(pos.start());
      const column = from - lineStart.pos + 1;
      onCursorChange(line, column);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      const { from } = ed.state.selection;
      const pos = ed.state.doc.resolve(from);
      const line = pos.index(0) + 1;
      const lineStart = ed.state.doc.resolve(pos.start());
      const column = from - lineStart.pos + 1;
      onCursorChange(line, column);
    },
  });

  useEffect(() => {
    if (editor) {
      onReady(editor);
    }
  }, [editor, onReady]);

  useEffect(() => {
    if (!editor || content === editor.getHTML()) return;

    const htmlContent = markdownToHtml(content);
    if (htmlContent === editor.getHTML()) return;

    isInternalChangeRef.current = true;
    editor.commands.setContent(htmlContent);
    isInternalChangeRef.current = false;
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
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
        .chapter-boundary {
          border-top: 2px dashed #d9d9d9;
          margin: 16px 0;
          padding-top: 8px;
          color: #999;
          font-size: 12px;
          text-align: center;
          user-select: none;
        }
      `}</style>
      <EditorContent editor={editor} />
    </div>
  );
};
