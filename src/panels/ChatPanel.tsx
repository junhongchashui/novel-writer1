import React, { useCallback } from 'react';
import { Button, Space, Typography, Alert, Tooltip } from 'antd';
import { ClearOutlined, RobotOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useChatStore } from '../stores/chatStore';
import { useEditorStore } from '../stores/editorStore';
import { useAgent } from '../hooks/useAgent';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { StreamingText } from '../components/chat/StreamingText';
import { ConversationList } from '../components/chat/ConversationList';
import { showConfirm } from '../components/common/ConfirmDialog';
import { getAgentModeLabel } from '../consts/modes';

const { Text } = Typography;

export const ChatPanel: React.FC = () => {
  const { t } = useTranslation();
  const messages = useChatStore((s) => s.messages);
  const isLoading = useChatStore((s) => s.isLoading);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const streamingText = useChatStore((s) => s.streamingText);
  const error = useChatStore((s) => s.error);
  const lastUserInput = useChatStore((s) => s.lastUserInput);
  const clearChat = useChatStore((s) => s.clearChat);
  const clearError = useChatStore((s) => s.clearError);
  const mode = useEditorStore((s) => s.mode);

  const { sendMessage, abortGeneration } = useAgent();

  const modeLabel = mode ? getAgentModeLabel(mode) : mode;

  const handleSend = useCallback(
    (text: string) => {
      sendMessage(text);
    },
    [sendMessage]
  );

  const handleClear = useCallback(async () => {
    const confirmed = await showConfirm(t('chat.confirmClearTitle'), t('chat.confirmClearContent'));
    if (confirmed) {
      clearChat();
    }
  }, [clearChat, t]);

  const handleStop = useCallback(() => {
    abortGeneration();
  }, [abortGeneration]);

  const handleRetry = useCallback(() => {
    const lastInput = useChatStore.getState().lastUserInput;
    clearError();
    if (lastInput.trim()) {
      // 找到最后一条用户消息并移除，避免重复发送
      const state = useChatStore.getState();
      const msgs = state.messages;
      const lastUserIdx = msgs.length - 1 - [...msgs].reverse().findIndex((m) => m.role === 'user');
      if (lastUserIdx >= 0 && lastUserIdx < msgs.length) {
        useChatStore.setState({ messages: msgs.slice(0, lastUserIdx) });
      }
      sendMessage(lastInput);
    }
  }, [clearError, sendMessage]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderLeft: '1px solid #f0f0f0',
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
          gap: 8,
        }}
      >
        <Space size={4} style={{ flex: 1, minWidth: 0 }}>
          <RobotOutlined style={{ color: '#1677ff', flexShrink: 0 }} />
          <ConversationList />
          <Text type="secondary" style={{ fontSize: 12, flexShrink: 0 }}>
            {modeLabel}
          </Text>
        </Space>
        <Tooltip title={t('chat.clearConversation')}>
          <Button
            type="text"
            size="small"
            icon={<ClearOutlined />}
            onClick={handleClear}
            disabled={messages.length === 0}
          />
        </Tooltip>
      </div>

      {error && (
        <Alert
          message={error}
          type="error"
          closable
          onClose={clearError}
          style={{ borderRadius: 0 }}
          action={
            lastUserInput.trim() ? (
              <Button size="small" onClick={handleRetry}>
                {t('common.retry')}
              </Button>
            ) : undefined
          }
        />
      )}

      <div style={{ flex: 1, overflow: 'hidden' }}>
        <MessageList messages={messages} />
      </div>

      {isStreaming && streamingText && (
        <div style={{ padding: '0 12px', maxHeight: 120, overflow: 'auto' }}>
          <StreamingText text={streamingText} />
        </div>
      )}

      <div style={{ borderTop: '1px solid #f0f0f0' }}>
        <ChatInput
          onSend={handleSend}
          isLoading={isLoading}
          onStop={handleStop}
        />
      </div>
    </div>
  );
};
