import React, { useEffect, useRef } from 'react';
import type { Message } from '../../types/message';
import { MessageBubble } from './MessageBubble';
import { ApprovalCard } from './ApprovalCard';
import { useChatStore } from '../../stores/chatStore';
import { useTranslation } from 'react-i18next';

interface MessageListProps {
  messages: Message[];
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const { t } = useTranslation();
  const bottomRef = useRef<HTMLDivElement>(null);
  const pendingApproval = useChatStore((s) => s.pendingApproval);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, pendingApproval]);

  if (messages.length === 0 && !pendingApproval) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: '#999',
          fontSize: 13,
        }}
      >
        {t('chat.startConversation')}
      </div>
    );
  }

  return (
    <div
      style={{
        height: '100%',
        overflow: 'auto',
        padding: '8px 12px',
      }}
    >
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {pendingApproval && <ApprovalCard key={pendingApproval.id} request={pendingApproval} />}
      <div ref={bottomRef} />
    </div>
  );
};
