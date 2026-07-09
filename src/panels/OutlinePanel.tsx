import React, { useCallback, useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  Dropdown,
  Input,
  Modal,
  Space,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CaretDownOutlined,
  CaretRightOutlined,
  MoreOutlined,
  FileTextOutlined,
  BookOutlined,
  MergeCellsOutlined,
  FileSearchOutlined,
} from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useProjectStore } from '../stores/projectStore';
import type { Volume, Chapter } from '../types/global';
import { showConfirm } from '../components/common/ConfirmDialog';
import { formatWordCount } from '../utils/format';
import { useTranslation } from 'react-i18next';

const { Text, Paragraph } = Typography;

const SORTABLE_TYPE_VOLUME = 'volume';
const SORTABLE_TYPE_CHAPTER = 'chapter';

interface SortableData {
  type: typeof SORTABLE_TYPE_VOLUME | typeof SORTABLE_TYPE_CHAPTER;
  id: number;
  volumeId?: number;
}

interface SortableChapterItemProps {
  chapter: Chapter;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onRename: (id: number, title: string) => void;
  onDelete: (id: number) => void;
  onEditSynopsis: (chapter: Chapter) => void;
}

const SortableChapterItem: React.FC<SortableChapterItemProps> = ({
  chapter,
  isSelected,
  onSelect,
  onRename,
  onDelete,
  onEditSynopsis,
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
    data: { type: SORTABLE_TYPE_CHAPTER, id: chapter.id, volumeId: chapter.volume_id } as SortableData,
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
    {
      key: 'synopsis',
      label: t('outline.editSynopsis'),
      icon: <FileSearchOutlined />,
      onClick: () => onEditSynopsis(chapter),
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

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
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

interface SortableVolumeItemProps {
  volume: Volume;
  chapters: Chapter[];
  selectedChapterId: number | null;
  onSelectChapter: (id: number) => void;
  onRenameVolume: (id: number, title: string) => void;
  onDeleteVolume: (id: number) => void;
  onCreateChapter: (volumeId: number, title?: string) => void;
  onRenameChapter: (id: number, title: string) => void;
  onDeleteChapter: (id: number) => void;
  onEditSynopsis: (chapter: Chapter) => void;
}

const SortableVolumeItem: React.FC<SortableVolumeItemProps> = ({
  volume,
  chapters,
  selectedChapterId,
  onSelectChapter,
  onRenameVolume,
  onDeleteVolume,
  onCreateChapter,
  onRenameChapter,
  onDeleteChapter,
  onEditSynopsis,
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
    id: `volume-${volume.id}`,
    data: { type: SORTABLE_TYPE_VOLUME, id: volume.id } as SortableData,
  });

  const [collapsed, setCollapsed] = useState(false);
  const [editingVolumeTitle, setEditingVolumeTitle] = useState(false);
  const [editVolumeValue, setEditVolumeValue] = useState(volume.title);
  const [showNewChapterInput, setShowNewChapterInput] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    marginBottom: 4,
  };

  const volumeChapterIds = chapters.map((ch) => `chapter-${ch.id}`);

  const menuItems = [
    {
      key: 'rename',
      label: t('common.rename'),
      icon: <EditOutlined />,
      onClick: () => {
        setEditVolumeValue(volume.title);
        setEditingVolumeTitle(true);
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
          onDeleteVolume(volume.id);
        }
      },
    },
  ];

  const handleVolumeTitleSubmit = () => {
    const trimmed = editVolumeValue.trim();
    if (trimmed && trimmed !== volume.title) {
      onRenameVolume(volume.id, trimmed);
    }
    setEditingVolumeTitle(false);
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
    <div ref={setNodeRef} style={style} {...attributes}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 8px',
          background: '#fafafa',
          borderRadius: 4,
          cursor: 'grab',
        }}
        {...listeners}
      >
        <Button
          type="text"
          size="small"
          icon={collapsed ? <CaretRightOutlined /> : <CaretDownOutlined />}
          onClick={() => setCollapsed(!collapsed)}
        />
        <BookOutlined style={{ marginRight: 6, color: '#1677ff' }} />
        {editingVolumeTitle ? (
          <Input
            size="small"
            value={editVolumeValue}
            onChange={(e) => setEditVolumeValue(e.target.value)}
            onPressEnter={handleVolumeTitleSubmit}
            onBlur={handleVolumeTitleSubmit}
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
        <SortableContext items={volumeChapterIds} strategy={verticalListSortingStrategy}>
          {chapters.map((chapter) => (
            <SortableChapterItem
              key={chapter.id}
              chapter={chapter}
              isSelected={chapter.id === selectedChapterId}
              onSelect={onSelectChapter}
              onRename={onRenameChapter}
              onDelete={onDeleteChapter}
              onEditSynopsis={onEditSynopsis}
            />
          ))}
        </SortableContext>
      )}
    </div>
  );
};

export const OutlinePanel: React.FC = () => {
  const { t } = useTranslation();
  const volumes = useProjectStore((s) => s.volumes);
  const chapters = useProjectStore((s) => s.chapters);
  const currentChapterId = useProjectStore((s) => s.currentChapterId);
  const selectChapter = useProjectStore((s) => s.selectChapter);
  const createVolume = useProjectStore((s) => s.createVolume);
  const renameVolume = useProjectStore((s) => s.renameVolume);
  const deleteVolume = useProjectStore((s) => s.deleteVolume);
  const reorderVolumes = useProjectStore((s) => s.reorderVolumes);
  const createChapter = useProjectStore((s) => s.createChapter);
  const renameChapter = useProjectStore((s) => s.renameChapter);
  const deleteChapter = useProjectStore((s) => s.deleteChapter);
  const reorderChapters = useProjectStore((s) => s.reorderChapters);
  const mergeChapters = useProjectStore((s) => s.mergeChapters);

  const [newVolumeTitle, setNewVolumeTitle] = useState('');
  const [showNewVolumeInput, setShowNewVolumeInput] = useState(false);
  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [mergeSelectedIds, setMergeSelectedIds] = useState<number[]>([]);
  const [mergeTitle, setMergeTitle] = useState('');
  const [merging, setMerging] = useState(false);
  const [synopsisChapter, setSynopsisChapter] = useState<Chapter | null>(null);
  const [synopsisValue, setSynopsisValue] = useState('');
  const [synopsisSaving, setSynopsisSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const activeData = active.data.current as SortableData | undefined;
      const overData = over.data.current as SortableData | undefined;

      if (!activeData || !overData) return;

      if (activeData.type === SORTABLE_TYPE_VOLUME && overData.type === SORTABLE_TYPE_VOLUME) {
        const oldIndex = volumes.findIndex((v) => v.id === activeData.id);
        const newIndex = volumes.findIndex((v) => v.id === overData.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(volumes, oldIndex, newIndex);
        reorderVolumes(reordered.map((v, i) => ({ id: v.id, sort_order: i })));
      }

      if (activeData.type === SORTABLE_TYPE_CHAPTER && overData.type === SORTABLE_TYPE_CHAPTER) {
        const volumeChapters = chapters.filter((ch) => ch.volume_id === activeData.volumeId);
        const oldIndex = volumeChapters.findIndex((ch) => ch.id === activeData.id);
        const newIndex = volumeChapters.findIndex((ch) => ch.id === overData.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(volumeChapters, oldIndex, newIndex);
        reorderChapters(reordered.map((ch, i) => ({ id: ch.id, sort_order: i })));
      }
    },
    [volumes, chapters, reorderVolumes, reorderChapters]
  );

  const handleCreateVolume = () => {
    const trimmed = newVolumeTitle.trim();
    if (trimmed) {
      createVolume(trimmed);
    }
    setNewVolumeTitle('');
    setShowNewVolumeInput(false);
  };

  const volumeIds = volumes.map((v) => `volume-${v.id}`);

  const handleCreateChapter = useCallback(
    (volumeId: number, title?: string) => {
      if (title) {
        createChapter(volumeId, title);
        return;
      }
      let chapterTitle = '';
      Modal.confirm({
        title: t('outline.newChapter'),
        content: (
          <Input
            placeholder={t('outline.chapterTitlePlaceholder')}
            onChange={(e) => { chapterTitle = e.target.value; }}
          />
        ),
        okText: t('common.create'),
        cancelText: t('common.cancel'),
        onOk: () => {
          return new Promise<void>((resolve) => {
            const trimmed = chapterTitle.trim();
            if (trimmed) {
              createChapter(volumeId, trimmed).then(() => resolve());
            } else {
              resolve();
            }
          });
        },
      });
    },
    [createChapter, t]
  );

  const handleRenameChapter = useCallback(
    (id: number, title: string) => {
      renameChapter(id, title);
    },
    [renameChapter]
  );

  const handleDeleteChapter = useCallback(
    (id: number) => {
      deleteChapter(id);
    },
    [deleteChapter]
  );

  const handleEditSynopsis = useCallback((chapter: Chapter) => {
    setSynopsisChapter(chapter);
    setSynopsisValue(chapter.synopsis || '');
  }, []);

  const handleSaveSynopsis = useCallback(async () => {
    if (!synopsisChapter) return;
    setSynopsisSaving(true);
    try {
      await window.electronAPI.chapter.update(synopsisChapter.id, {
        synopsis: synopsisValue.trim(),
      });
      await useProjectStore.getState().loadChapters();
      message.success(t('outline.synopsisSaved'));
      setSynopsisChapter(null);
      setSynopsisValue('');
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(`${t('editor.saveFailed')}: ${errMsg}`);
    } finally {
      setSynopsisSaving(false);
    }
  }, [synopsisChapter, synopsisValue, t]);

  const openMergeModal = useCallback(() => {
    setMergeSelectedIds([]);
    setMergeTitle('');
    setMergeModalOpen(true);
  }, []);

  const handleMergeToggle = useCallback(
    (chapterId: number, checked: boolean) => {
      setMergeSelectedIds((prev) => {
        if (checked) return [...prev, chapterId];
        return prev.filter((id) => id !== chapterId);
      });
    },
    []
  );

  const handleMergeAllInVolume = useCallback(
    (volumeId: number, checked: boolean) => {
      const volumeChapterIds = chapters
        .filter((ch) => ch.volume_id === volumeId)
        .map((ch) => ch.id);
      setMergeSelectedIds((prev) => {
        if (checked) {
          const merged = new Set([...prev, ...volumeChapterIds]);
          return Array.from(merged);
        }
        return prev.filter((id) => !volumeChapterIds.includes(id));
      });
    },
    [chapters]
  );

  const sortedChapters = useMemo(
    () => [...chapters].sort((a, b) => a.sort_order - b.sort_order),
    [chapters]
  );

  const handleConfirmMerge = useCallback(async () => {
    if (mergeSelectedIds.length < 2) {
      message.warning(t('outline.selectAtLeastTwoChapters'));
      return;
    }
    const trimmedTitle = mergeTitle.trim();
    if (!trimmedTitle) {
      message.warning(t('outline.enterMergeTitle'));
      return;
    }
    setMerging(true);
    try {
      const orderedIds = sortedChapters
        .filter((ch) => mergeSelectedIds.includes(ch.id))
        .map((ch) => ch.id);
      await mergeChapters(orderedIds, trimmedTitle);
      message.success(t('outline.chaptersMerged'));
      setMergeModalOpen(false);
      setMergeSelectedIds([]);
      setMergeTitle('');
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(`${t('outline.mergeFailed')}: ${errMsg}`);
    } finally {
      setMerging(false);
    }
  }, [mergeSelectedIds, mergeTitle, sortedChapters, mergeChapters, t]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRight: '1px solid #f0f0f0',
        background: '#fff',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <Text strong>{t('outline.title')}</Text>
        <Space size={4}>
          <Tooltip title={t('outline.mergeChaptersTooltip')}>
            <Button
              type="text"
              size="small"
              icon={<MergeCellsOutlined />}
              onClick={openMergeModal}
              disabled={chapters.length < 2}
            >
              {t('outline.merge')}
            </Button>
          </Tooltip>
          <Button
            type="dashed"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => setShowNewVolumeInput(true)}
          >
            {t('outline.newVolume')}
          </Button>
        </Space>
      </div>

      {showNewVolumeInput && (
        <div style={{ padding: '8px 12px' }}>
          <Input
            size="small"
            placeholder={t('outline.volumeName')}
            value={newVolumeTitle}
            onChange={(e) => setNewVolumeTitle(e.target.value)}
            onPressEnter={handleCreateVolume}
            onBlur={handleCreateVolume}
            autoFocus
          />
        </div>
      )}

      <div style={{ flex: 1, overflow: 'auto', padding: '4px 8px' }}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={volumeIds} strategy={verticalListSortingStrategy}>
            {volumes.map((volume) => {
              const volumeChapters = chapters
                .filter((ch) => ch.volume_id === volume.id)
                .sort((a, b) => a.sort_order - b.sort_order);

              return (
                <SortableVolumeItem
                  key={volume.id}
                  volume={volume}
                  chapters={volumeChapters}
                  selectedChapterId={currentChapterId}
                  onSelectChapter={selectChapter}
                  onRenameVolume={renameVolume}
                  onDeleteVolume={deleteVolume}
                  onCreateChapter={handleCreateChapter}
                  onRenameChapter={handleRenameChapter}
                  onDeleteChapter={handleDeleteChapter}
                  onEditSynopsis={handleEditSynopsis}
                />
              );
            })}
          </SortableContext>
        </DndContext>

        {volumes.length === 0 && (
          <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>
            <Text type="secondary">{t('outline.emptyHint')}</Text>
          </div>
        )}
      </div>

      <Modal
        title={t('outline.mergeChaptersTitle')}
        open={mergeModalOpen}
        onOk={handleConfirmMerge}
        onCancel={() => setMergeModalOpen(false)}
        okText={t('outline.merge')}
        cancelText={t('common.cancel')}
        confirmLoading={merging}
        okButtonProps={{ disabled: mergeSelectedIds.length < 2 || !mergeTitle.trim() }}
        destroyOnHidden
        width={480}
      >
        <div style={{ maxHeight: 320, overflow: 'auto', marginBottom: 12 }}>
          {volumes.map((volume) => {
            const volumeChapters = sortedChapters.filter(
              (ch) => ch.volume_id === volume.id
            );
            if (volumeChapters.length === 0) return null;
            const allVolumeSelected = volumeChapters.every((ch) =>
              mergeSelectedIds.includes(ch.id)
            );
            const indeterminate =
              !allVolumeSelected &&
              volumeChapters.some((ch) => mergeSelectedIds.includes(ch.id));
            return (
              <div key={volume.id} style={{ marginBottom: 8 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '4px 0',
                    background: '#fafafa',
                    borderRadius: 4,
                    paddingLeft: 8,
                  }}
                >
                  <Checkbox
                    checked={allVolumeSelected}
                    indeterminate={indeterminate}
                    onChange={(e) =>
                      handleMergeAllInVolume(volume.id, e.target.checked)
                    }
                  >
                    <BookOutlined style={{ marginRight: 4, color: '#1677ff' }} />
                    <Text strong style={{ fontSize: 13 }}>
                      {volume.title}
                    </Text>
                  </Checkbox>
                </div>
                {volumeChapters.map((ch) => (
                  <div
                    key={ch.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px 8px 4px 32px',
                    }}
                  >
                    <Checkbox
                      checked={mergeSelectedIds.includes(ch.id)}
                      onChange={(e) =>
                        handleMergeToggle(ch.id, e.target.checked)
                      }
                    >
                      <FileTextOutlined style={{ marginRight: 4, color: '#999', fontSize: 12 }} />
                      <Text style={{ fontSize: 13 }}>{ch.title}</Text>
                      <Text type="secondary" style={{ fontSize: 11, marginLeft: 8 }}>
                        {formatWordCount(ch.word_count)}
                      </Text>
                    </Checkbox>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <Input
          placeholder={t('outline.mergedChapterTitlePlaceholder')}
          value={mergeTitle}
          onChange={(e) => setMergeTitle(e.target.value)}
          prefix={<EditOutlined />}
          autoFocus
        />
        <div style={{ marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('outline.selectedChaptersCount', { count: mergeSelectedIds.length })}
            {mergeSelectedIds.length >= 2
              ? t('outline.mergeHintMerge')
              : t('outline.mergeHintMin')}
          </Text>
        </div>
      </Modal>

      <Modal
        title={synopsisChapter ? `${t('outline.editSynopsis')} - ${synopsisChapter.title}` : t('outline.editSynopsis')}
        open={synopsisChapter !== null}
        onOk={handleSaveSynopsis}
        onCancel={() => {
          setSynopsisChapter(null);
          setSynopsisValue('');
        }}
        okText={t('common.save')}
        cancelText={t('common.cancel')}
        confirmLoading={synopsisSaving}
        destroyOnHidden
        width={520}
      >
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
          {t('outline.synopsisDesc')}
        </Text>
        <Input.TextArea
          value={synopsisValue}
          onChange={(e) => setSynopsisValue(e.target.value)}
          placeholder={t('outline.synopsisPlaceholder')}
          autoSize={{ minRows: 4, maxRows: 8 }}
          autoFocus
        />
      </Modal>
    </div>
  );
};
