import React from 'react';
import { Card, Dropdown, Modal, Input, message } from 'antd';
import {
  FolderOpenOutlined,
  EditOutlined,
  DeleteOutlined,
  ExportOutlined,
  EllipsisOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { WordCount } from '../common/WordCount';
import { formatDate } from '../../utils/format';
import { exportProject } from '../../services/file/exportService';
import type { Project } from '../../types/global.d';

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
  onDelete: () => void;
  onRename: (name: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onOpen,
  onDelete,
  onRename,
}) => {
  const { t } = useTranslation();
  const [renameModalOpen, setRenameModalOpen] = React.useState(false);
  const [newName, setNewName] = React.useState(project.name);
  const [exporting, setExporting] = React.useState(false);

  const handleRenameOk = (): void => {
    const trimmed = newName.trim();
    if (!trimmed) {
      message.warning(t('project.nameRequired'));
      return;
    }
    onRename(trimmed);
    setRenameModalOpen(false);
  };

  const handleExport = async (): Promise<void> => {
    setExporting(true);
    try {
      const blob = await exportProject(project.id);
      const safeName = (project.name || 'project').replace(/[\\/:*?"<>|]/g, '_');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      message.success(t('project.exported'));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(`${t('project.exportFailed')}: ${errMsg}`);
    } finally {
      setExporting(false);
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'open',
      label: t('project.open'),
      icon: <FolderOpenOutlined />,
      onClick: onOpen,
    },
    {
      key: 'rename',
      label: t('common.rename'),
      icon: <EditOutlined />,
      onClick: () => {
        setNewName(project.name);
        setRenameModalOpen(true);
      },
    },
    {
      key: 'export',
      label: exporting ? t('project.exporting') : t('project.exportZip'),
      icon: <ExportOutlined />,
      disabled: exporting,
      onClick: handleExport,
    },
    { type: 'divider' as const },
    {
      key: 'delete',
      label: t('common.delete'),
      icon: <DeleteOutlined />,
      danger: true,
      onClick: onDelete,
    },
  ];

  return (
    <>
      <Card
        hoverable
        size="small"
        style={{ minWidth: 200, maxWidth: 280 }}
        onClick={onOpen}
        title={
          <span style={{ fontWeight: 'bold', fontSize: 15 }}>{project.name}</span>
        }
        extra={
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <EllipsisOutlined
              style={{ fontSize: 18, cursor: 'pointer' }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            />
          </Dropdown>
        }
      >
        <div style={{ color: '#8c8c8c', fontSize: 13 }}>
          <div>
            {t('editor.wordCount')}：<WordCount count={project.total_words} />
          </div>
          <div>{t('project.lastModified')}：{formatDate(project.updated_at)}</div>
        </div>
      </Card>
      <Modal
        title={t('project.renameTitle')}
        open={renameModalOpen}
        onOk={handleRenameOk}
        onCancel={() => setRenameModalOpen(false)}
        okText={t('common.confirm')}
        cancelText={t('common.cancel')}
        destroyOnHidden
      >
        <Input
          value={newName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setNewName(e.target.value)
          }
          placeholder={t('project.enterNewName')}
          onPressEnter={handleRenameOk}
        />
      </Modal>
    </>
  );
};
