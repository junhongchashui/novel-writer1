import React, { useState } from 'react';
import { Dropdown, Button, Input, Space, Modal, Popconfirm } from 'antd';
import {
  PlusOutlined,
  MessageOutlined,
  EditOutlined,
  DeleteOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { useChatStore } from '../../stores/chatStore';
import { useTranslation } from 'react-i18next';

export const ConversationList: React.FC = () => {
  const { t } = useTranslation();
  const conversations = useChatStore((s) => s.conversations);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const switchConversation = useChatStore((s) => s.switchConversation);
  const renameConversation = useChatStore((s) => s.renameConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);

  const [renamingId, setRenamingId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const activeConversation = conversations.find((c) => c.id === activeConversationId);
  const activeTitle = activeConversation?.title || t('chat.conversation');

  const handleNewConversation = (): void => {
    void createConversation();
  };

  const handleSwitch = (id: number): void => {
    if (id !== activeConversationId) {
      void switchConversation(id);
    }
  };

  const handleRenameStart = (id: number, currentTitle: string): void => {
    setRenamingId(id);
    setRenameValue(currentTitle);
  };

  const handleRenameConfirm = (): void => {
    if (renamingId !== null && renameValue.trim()) {
      void renameConversation(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue('');
  };

  const handleDelete = (id: number): void => {
    void deleteConversation(id);
  };

  const menuItems = conversations.map((conv) => ({
    key: String(conv.id),
    label: (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          minWidth: 200,
          padding: '4px 0',
          fontWeight: conv.id === activeConversationId ? 600 : 400,
          color: conv.id === activeConversationId ? '#1677ff' : undefined,
        }}
        onClick={() => handleSwitch(conv.id)}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {conv.title}
        </span>
        <Space size={2}>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              handleRenameStart(conv.id, conv.title);
            }}
          />
          <Popconfirm
            title={t('chat.confirmDeleteConversationTitle')}
            description={t('chat.confirmDeleteConversationContent')}
            onConfirm={(e) => {
              e?.stopPropagation();
              handleDelete(conv.id);
            }}
            onCancel={(e) => e?.stopPropagation()}
            okText={t('common.delete')}
            cancelText={t('common.cancel')}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => e.stopPropagation()}
            />
          </Popconfirm>
        </Space>
      </div>
    ),
  }));

  return (
    <>
      <Dropdown
        menu={{ items: menuItems }}
        trigger={['click']}
        placement="bottomLeft"
      >
        <Button
          type="text"
          size="small"
          icon={<MessageOutlined />}
          style={{ maxWidth: 160 }}
        >
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {activeTitle}
          </span>
          <DownOutlined style={{ fontSize: 10, marginLeft: 4 }} />
        </Button>
      </Dropdown>

      <Button
        type="text"
        size="small"
        icon={<PlusOutlined />}
        onClick={handleNewConversation}
        title={t('chat.newConversation')}
      />

      <Modal
        title={t('chat.renameConversation')}
        open={renamingId !== null}
        onOk={handleRenameConfirm}
        onCancel={() => {
          setRenamingId(null);
          setRenameValue('');
        }}
        okText={t('common.confirm')}
        cancelText={t('common.cancel')}
        destroyOnClose
      >
        <Input
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onPressEnter={handleRenameConfirm}
          placeholder={t('chat.enterConversationName')}
          autoFocus
        />
      </Modal>
    </>
  );
};
