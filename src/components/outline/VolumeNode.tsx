import React, { useState } from 'react';
import {
  Button,
  Input,
  Dropdown,
  Tooltip,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CaretDownOutlined,
  CaretRightOutlined,
  MoreOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { ChapterNode } from './ChapterNode';
import { showConfirm } from '../common/ConfirmDialog';
import type { Volume, Chapter } from '../../types/global';

const { Text } = Typography;

interface VolumeNodeProps {
  volume: Volume;
  chapters: Chapter[];
  onSelectChapter: (id: number) => void;
  currentChapterId: number | null;
  onRename: (id: number, title: string) => void;
  onDelete: (id: number) => void;
  onCreateChapter: (volumeId: number, title: string) => void;
}

export const VolumeNode: React.FC<VolumeNodeProps> = ({
  volume,
  chapters,
  onSelectChapter,
  currentChapterId,
  onRename,
  onDelete,
  onCreateChapter,
}) => {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [editValue, setEditValue] = useState(volume.title);
  const [showNewChapterInput, setShowNewChapterInput] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');

  const menuItems = [
    {
      key: 'rename',
      label: t('common.rename'),
      icon: <EditOutlined />,
      onClick: () => {
        setEditValue(volume.title);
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
        const confirmed = await showConfirm(t('outline.confirmDeleteVolumeTitle'), t('outline.confirmDeleteVolumeContent'));
        if (confirmed) {
          onDelete(volume.id);
        }
      },
    },
  ];

  const handleTitleSubmit = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== volume.title) {
      onRename(volume.id, trimmed);
    }
    setEditingTitle(false);
  };

  const handleNewChapterSubmit = () => {
    const trimmed = newChapterTitle.trim();
    if (trimmed) {
      onCreateChapter(volume.id, trimmed);
    }
    setNewChapterTitle('');
    setShowNewChapterInput(false);
  };

  return (
    <div style={{ marginBottom: 4 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 8px',
          background: '#fafafa',
          borderRadius: 4,
          cursor: 'grab',
        }}
      >
        <Button
          type="text"
          size="small"
          icon={collapsed ? <CaretRightOutlined /> : <CaretDownOutlined />}
          onClick={() => setCollapsed(!collapsed)}
        />
        <BookOutlined style={{ marginRight: 6, color: '#1677ff' }} />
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
          <Text strong style={{ flex: 1, fontSize: 13 }}>
            {volume.title}
          </Text>
        )}
        <Text type="secondary" style={{ fontSize: 11, marginRight: 4 }}>
          {t('outline.chapterCount', { count: chapters.length })}
        </Text>
        <Tooltip title={t('outline.newChapter')}>
          <Button
            type="text"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => setShowNewChapterInput(true)}
          />
        </Tooltip>
        <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
          <Button type="text" size="small" icon={<MoreOutlined />} />
        </Dropdown>
      </div>

      {showNewChapterInput && (
        <div style={{ padding: '2px 8px 2px 32px' }}>
          <Input
            size="small"
            placeholder={t('outline.chapterTitlePlaceholder')}
            value={newChapterTitle}
            onChange={(e) => setNewChapterTitle(e.target.value)}
            onPressEnter={handleNewChapterSubmit}
            onBlur={handleNewChapterSubmit}
            autoFocus
          />
        </div>
      )}

      {!collapsed && (
        <div>
          {chapters.map((chapter) => (
            <ChapterNode
              key={chapter.id}
              chapter={chapter}
              isSelected={chapter.id === currentChapterId}
              onSelect={onSelectChapter}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};
