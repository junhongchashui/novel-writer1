import React from 'react';
import { List, Tag, Button, Space, Typography, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, CheckOutlined, PlusOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../../stores/settingsStore';
import type { ModelProvider } from '../../stores/settingsStore';

const { Text } = Typography;

interface ProviderListProps {
  onAdd: () => void;
  onEdit: (provider: ModelProvider) => void;
}

export const ProviderList: React.FC<ProviderListProps> = ({ onAdd, onEdit }) => {
  const { t } = useTranslation();
  const providers = useSettingsStore((s) => s.providers);
  const activeProviderId = useSettingsStore((s) => s.activeProviderId);
  const setActiveProvider = useSettingsStore((s) => s.setActiveProvider);
  const deleteProvider = useSettingsStore((s) => s.deleteProvider);

  return (
    <div>
      {providers.length > 0 ? (
        <List
          dataSource={providers}
          renderItem={(item: ModelProvider) => {
            const isActive = item.id === activeProviderId;
            return (
              <List.Item
                style={{
                  background: isActive ? '#e6f4ff' : undefined,
                  borderRadius: 8,
                  padding: '12px 16px',
                  marginBottom: 8,
                }}
                actions={[
                  <Button
                    key="edit"
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => onEdit(item)}
                  >
                    {t('common.edit')}
                  </Button>,
                  <Popconfirm
                    key="delete"
                    title={t('provider.confirmDelete')}
                    onConfirm={() => deleteProvider(item.id)}
                    okText={t('common.confirm')}
                    cancelText={t('common.cancel')}
                  >
                    <Button type="text" danger icon={<DeleteOutlined />}>
                      {t('common.delete')}
                    </Button>
                  </Popconfirm>,
                  !isActive && (
                    <Button
                      key="use"
                      type="text"
                      icon={<CheckOutlined />}
                      onClick={() => setActiveProvider(item.id)}
                    >
                      {t('provider.setActive')}
                    </Button>
                  ),
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Text strong>{item.name}</Text>
                      {isActive && (
                        <Tag color="blue" style={{ margin: 0 }}>
                          {t('provider.active')}
                        </Tag>
                      )}
                    </Space>
                  }
                  description={
                    <Space size="middle">
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.baseUrl}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {t('provider.modelLabel')}：{item.defaultModel}
                      </Text>
                    </Space>
                  }
                />
              </List.Item>
            );
          }}
        />
      ) : (
        <div style={{ padding: '24px 0', textAlign: 'center' }}>
          <Text type="secondary">{t('provider.noProviders')}</Text>
        </div>
      )}
      <Button
        type="dashed"
        icon={<PlusOutlined />}
        onClick={onAdd}
        block
        style={{ marginTop: 12 }}
      >
        {t('provider.add')}
      </Button>
    </div>
  );
};
