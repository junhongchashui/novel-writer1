import React from 'react';
import { Modal, Button, Typography, Space, Alert } from 'antd';
import { FolderOpenOutlined, FileTextOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;

export interface ImportPayload {
  filePath?: string;
  file?: File;
}

interface ImportDialogProps {
  open: boolean;
  onCancel: () => void;
  onImport: (payload: ImportPayload) => void;
}

export const ImportDialog: React.FC<ImportDialogProps> = ({
  open,
  onCancel,
  onImport,
}) => {
  const { t } = useTranslation();
  const [selectedPath, setSelectedPath] = React.useState('');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState('');

  const isElectron = typeof window !== 'undefined' && Boolean((window as any).electronAPI?.project?.import);

  const handleSelectFile = async (): Promise<void> => {
    setError('');
    if (isElectron) {
      try {
        const result = await window.electronAPI.dialog.openFile({
          filters: [{ name: t('project.zipFile'), extensions: ['zip'] }],
        });
        if (result) {
          setSelectedPath(result);
          setSelectedFile(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : t('project.openFileFailed'));
      }
    } else {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.zip';
      input.onchange = () => {
        const file = input.files?.[0];
        if (file) {
          setSelectedFile(file);
          setSelectedPath(file.name);
        }
      };
      input.click();
    }
  };

  const handleImport = (): void => {
    if (selectedPath || selectedFile) {
      onImport({ filePath: selectedPath || undefined, file: selectedFile || undefined });
      setSelectedPath('');
      setSelectedFile(null);
      setError('');
    }
  };

  const handleCancel = (): void => {
    setSelectedPath('');
    setSelectedFile(null);
    setError('');
    onCancel();
  };

  return (
    <Modal
      title={t('project.importTitle')}
      open={open}
      onOk={handleImport}
      onCancel={handleCancel}
      okText={t('common.import')}
      cancelText={t('common.cancel')}
      okButtonProps={{ disabled: !selectedPath && !selectedFile }}
      destroyOnHidden
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <Button
          icon={<FolderOpenOutlined />}
          onClick={handleSelectFile}
          block
        >
          {t('project.selectZipFile')}
        </Button>
        {(selectedPath || selectedFile) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
            <FileTextOutlined />
            <Text ellipsis style={{ maxWidth: 360 }}>
              {selectedFile ? selectedFile.name : selectedPath}
            </Text>
          </div>
        )}
        {error && <Alert type="error" message={error} showIcon />}
        <Alert
          type="info"
          showIcon
          message={t('project.importWillNotOverwrite')}
        />
      </Space>
    </Modal>
  );
};
