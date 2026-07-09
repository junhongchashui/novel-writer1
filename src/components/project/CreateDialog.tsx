import React from 'react';
import { Modal, Input, message } from 'antd';
import { useTranslation } from 'react-i18next';

interface CreateDialogProps {
  open: boolean;
  onCancel: () => void;
  onOk: (name: string) => Promise<void>;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({
  open,
  onCancel,
  onOk,
}) => {
  const { t } = useTranslation();
  const [name, setName] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleOk = async (): Promise<void> => {
    const trimmed = name.trim();
    if (!trimmed) {
      message.warning(t('project.nameRequired'));
      return;
    }
    setLoading(true);
    try {
      await onOk(trimmed);
      setName('');
      setLoading(false);
    } catch {
      message.error(t('project.createFailed'));
      setLoading(false);
    }
  };

  const handleCancel = (): void => {
    setName('');
    onCancel();
  };

  return (
    <Modal
      title={t('project.createTitle')}
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText={t('common.create')}
      cancelText={t('common.cancel')}
      confirmLoading={loading}
      destroyOnHidden
    >
      <Input
        value={name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setName(e.target.value)
        }
        placeholder={t('project.enterProjectName')}
        onPressEnter={handleOk}
      />
    </Modal>
  );
};
