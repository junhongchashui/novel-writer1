import React, { useState } from 'react';
import {
  Button,
  Input,
  Dropdown,
  Typography,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import { showConfirm } from '../common/ConfirmDialog';
import { formatWordCount } from '../../utils/format';
import type { Chapter } from '../../types/global';

const { Text } = Typography;

interface ChapterNodeProps {
  chapter: Chapter;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onRename: (id: number, title: string) => void;
  onDelete: (id: number) => void;
}

export const ChapterNode: React.FC<ChapterNodeProps> = ({
  chapter,
  isSelected,
  onSelect,
  onRename,
  onDelete,
}) => {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `chapter-${chapter.id}`,
    data: { type: 'chapter', id: chapter.id, volumeId: chapter.volume_id },
  });

  const [editingTitle, setEditingTitle] = useState(false);
  const [editValue, setEditValue] = useState(chapter.title);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    display: 'flex',
    alignItems: 'center',
    padding: '2px 8px 2px 32px',
    cursor: 'pointer',
    background: isSelected ? '#e6f4ff' : 'transparent',
    borderRadius: 4,
    margin: '1px 0',
  };

  const menuItems = [
    {
      key: 'rename',
      label: t('common.rename'),
      icon: <EditOutlined />,
      onClick: () => {
        setEditValue(chapter.title);
        setEditingTitle(true);
      },
    },
    { type: 'divider' as const },
    {
      key: 'delete',
      label: t('common.delete'),
      icon: <DeleteOutlined />,
      danger: true,
      onClick: async () => {
        const confirmed = await showConfirm(t('outline.confirmDeleteChapterTitle'), t('outline.confirmDeleteChapterContent'));
        if (confirmed) {
          onDelete(chapter.id);
        }
      },
    },
  ];

  const handleTitleSubmit = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== chapter.title) {
      onRename(chapter.id, trimmed);
    }
    setEditingTitle(false);
  };

  const handleDoubleClick = () => {
    setEditValue(chapter.title);
    setEditingTitle(true);
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onDoubleClick={handleDoubleClick}>
      <FileTextOutlined style={{ fontSize: 12, marginRight: 6, color: '#999' }} />
      {editingTitle ? (
        <Input
          size="small"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onPressEnter={handleTitleSubmit}
          onBlur={handleTitleSubmit}
          autoFocus
          style={{ flex: 1 }}
        />
      ) : (
        <Text
          style={{ flex: 1, fontSize: 13 }}
          onClick={() => onSelect(chapter.id)}
          ellipsis
        >
          {chapter.title}
        </Text>
      )}
      <Text type="secondary" style={{ fontSize: 11, marginRight: 4 }}>
        {formatWordCount(chapter.word_count)}
      </Text>
      <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
        <Button type="text" size="small" icon={<MoreOutlined />} style={{ fontSize: 12 }} />
      </Dropdown>
    </div>
  );
};
