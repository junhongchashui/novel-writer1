import React from 'react';
import { Modal, Form, Input, message } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ModelProvider } from '../../stores/settingsStore';
import { generateId } from '../../utils/format';

interface ProviderFormProps {
  open: boolean;
  provider?: ModelProvider;
  onSave: (provider: ModelProvider) => void;
  onCancel: () => void;
}

export const ProviderForm: React.FC<ProviderFormProps> = ({
  open,
  provider,
  onSave,
  onCancel,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const isEditing = !!provider;

  React.useEffect(() => {
    if (open) {
      if (provider) {
        form.setFieldsValue({
          name: provider.name,
          apiKey: provider.apiKey,
          baseUrl: provider.baseUrl,
          defaultModel: provider.defaultModel,
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, provider, form]);

  const handleOk = async (): Promise<void> => {
    try {
      const values = await form.validateFields();
      const result: ModelProvider = {
        id: provider?.id || generateId(),
        name: values.name,
        apiKey: values.apiKey,
        baseUrl: values.baseUrl,
        defaultModel: values.defaultModel,
      };
      onSave(result);
    } catch {
      message.warning(t('provider.formIncomplete'));
    }
  };

  return (
    <Modal
      title={isEditing ? t('provider.edit') : t('provider.add')}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText={t('common.save')}
      cancelText={t('common.cancel')}
      destroyOnHidden
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="name"
          label={t('provider.name')}
          rules={[{ required: true, message: t('provider.enterName') }]}
        >
          <Input placeholder={t('provider.namePlaceholder')} />
        </Form.Item>
        <Form.Item
          name="apiKey"
          label={t('provider.apiKey')}
          rules={[{ required: true, message: t('provider.enterApiKey') }]}
        >
          <Input.Password placeholder={t('provider.apiKeyPlaceholder')} />
        </Form.Item>
        <Form.Item
          name="baseUrl"
          label={t('provider.baseUrl')}
          rules={[{ required: true, message: t('provider.enterBaseUrl') }]}
        >
          <Input placeholder={t('provider.baseUrlPlaceholder')} />
        </Form.Item>
        <Form.Item
          name="defaultModel"
          label={t('provider.defaultModel')}
          rules={[{ required: true, message: t('provider.enterModel') }]}
        >
          <Input placeholder={t('provider.modelPlaceholder')} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
