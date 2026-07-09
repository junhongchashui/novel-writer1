import React, { useCallback, useEffect, useState, useRef } from 'react';
import { Button, Input, Space } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useChatStore } from '../../stores/chatStore';

const { TextArea } = Input;

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  onStop: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading, onStop }) => {
  const { t } = useTranslation();
  const [value, setValue] = useState('');
  const composingRef = useRef(false);
  const error = useChatStore((s) => s.error);
  const lastUserInput = useChatStore((s) => s.lastUserInput);

  // 发生错误时回填上次输入，便于用户编辑后重发
  useEffect(() => {
    if (error && lastUserInput && !value) {
      setValue(lastUserInput);
    }
  }, [error, lastUserInput, value]);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
  }, [value, isLoading, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (composingRef.current) return;

      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleCompositionStart = useCallback(() => {
    composingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(() => {
    composingRef.current = false;
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        padding: '8px 12px',
        gap: 8,
      }}
    >
      <TextArea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        placeholder={t('chat.inputPlaceholder')}
        autoSize={{ minRows: 2, maxRows: 6 }}
        disabled={isLoading}
        style={{ flex: 1 }}
      />
      <Space>
        {isLoading ? (
          <Button danger onClick={onStop}>
            {t('common.stop')}
          </Button>
        ) : (
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSend}
            disabled={!value.trim()}
          >
            {t('common.send')}
          </Button>
        )}
      </Space>
    </div>
  );
};
