import React, { useCallback } from 'react';
import { Button, Space, Tooltip, Dropdown } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import type { Editor } from '@tiptap/react';
import { useTranslation } from 'react-i18next';

interface EditorToolbarProps {
  editor: Editor | null;
}

const HEADING_LEVELS = [1, 2, 3] as const;

const HEADING_LABELS: Record<number, string> = {
  1: 'H1',
  2: 'H2',
  3: 'H3',
};

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ editor }) => {
  const { t } = useTranslation();

  const handleBold = useCallback(() => {
    editor?.chain().focus().toggleBold().run();
  }, [editor]);

  const handleItalic = useCallback(() => {
    editor?.chain().focus().toggleItalic().run();
  }, [editor]);

  const handleHeading = useCallback(
    (level: 1 | 2 | 3) => {
      editor?.chain().focus().toggleHeading({ level }).run();
    },
    [editor]
  );

  const handleBulletList = useCallback(() => {
    editor?.chain().focus().toggleBulletList().run();
  }, [editor]);

  const handleOrderedList = useCallback(() => {
    editor?.chain().focus().toggleOrderedList().run();
  }, [editor]);

  const handleBlockquote = useCallback(() => {
    editor?.chain().focus().toggleBlockquote().run();
  }, [editor]);

  const getCurrentHeadingLabel = (): string => {
    if (editor?.isActive('heading', { level: 1 })) return HEADING_LABELS[1];
    if (editor?.isActive('heading', { level: 2 })) return HEADING_LABELS[2];
    if (editor?.isActive('heading', { level: 3 })) return HEADING_LABELS[3];
    return t('editor.bodyText');
  };

  const headingMenuItems = HEADING_LEVELS.map((level) => ({
    key: `h${level}`,
    label: t('editor.headingLevel', { level }),
    onClick: () => handleHeading(level),
  }));

  if (!editor) {
    return null;
  }

  return (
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
            onClick={handleBold}
          />
        </Tooltip>
        <Tooltip title={t('editor.italicTooltip')}>
          <Button
            type={editor.isActive('italic') ? 'primary' : 'text'}
            size="small"
            icon={<ItalicOutlined />}
            onClick={handleItalic}
          />
        </Tooltip>
        <Dropdown menu={{ items: headingMenuItems }} trigger={['click']}>
          <Button type="text" size="small">
            <MenuOutlined />
            <span style={{ marginLeft: 4, fontSize: 12 }}>
              {getCurrentHeadingLabel()}
            </span>
          </Button>
        </Dropdown>
        <Tooltip title={t('editor.bulletList')}>
          <Button
            type={editor.isActive('bulletList') ? 'primary' : 'text'}
            size="small"
            icon={<UnorderedListOutlined />}
            onClick={handleBulletList}
          />
        </Tooltip>
        <Tooltip title={t('editor.orderedList')}>
          <Button
            type={editor.isActive('orderedList') ? 'primary' : 'text'}
            size="small"
            icon={<OrderedListOutlined />}
            onClick={handleOrderedList}
          />
        </Tooltip>
        <Tooltip title={t('editor.blockquote')}>
          <Button
            type={editor.isActive('blockquote') ? 'primary' : 'text'}
            size="small"
            icon={<span style={{ fontSize: 14, fontWeight: 'bold' }}>"</span>}
            onClick={handleBlockquote}
          />
        </Tooltip>
      </Space>
    </div>
  );
};
