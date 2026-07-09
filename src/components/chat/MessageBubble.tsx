import React from 'react';
import { Typography } from 'antd';
import dayjs from 'dayjs';
import type { Message, Thought, ToolCall } from '../../types/message';
import { ToolCallCard } from './ToolCallCard';
import { ThoughtBlock } from './ThoughtBlock';
import { SimpleMarkdown } from './SimpleMarkdown';

const { Text } = Typography;

interface MessageBubbleProps {
  message: Message;
}

type DisplayItem =
  | { kind: 'thought'; data: Thought; ts: number }
  | { kind: 'toolCall'; data: ToolCall; ts: number };

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: 12,
        }}
      >
        <div
          style={{
            maxWidth: '90%',
            padding: '4px 12px',
            borderRadius: 10,
            background: '#fafafa',
            border: '1px dashed #d9d9d9',
            color: '#999',
            fontSize: 12,
            textAlign: 'center',
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  const thoughts = message.thoughts ?? [];
  const toolCalls = message.toolCalls ?? [];

  const items: DisplayItem[] = [
    ...thoughts.map((t) => ({ kind: 'thought' as const, data: t, ts: t.timestamp })),
    ...toolCalls.map((tc) => ({
      kind: 'toolCall' as const,
      data: tc,
      ts: tc.timestamp ?? message.timestamp,
    })),
  ].sort((a, b) => a.ts - b.ts);

  const hasContent = Boolean(message.content.trim());
  const hasItems = items.length > 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 12,
      }}
    >
      {!isUser && hasItems && (
        <div style={{ width: '100%', marginBottom: 4 }}>
          {items.map((item) =>
            item.kind === 'thought' ? (
              <ThoughtBlock key={`thought-${item.data.id}`} thoughts={[item.data]} />
            ) : (
              <ToolCallCard key={`tool-${item.data.id}`} toolCall={item.data} />
            )
          )}
        </div>
      )}

      {(hasContent || (!isUser && !hasItems)) && (
        <div
          style={{
            maxWidth: isUser ? '80%' : '90%',
            padding: '8px 12px',
            borderRadius: 12,
            wordBreak: 'break-word',
            ...(isUser
              ? {
                  background: '#1677ff',
                  color: '#fff',
                  borderBottomRightRadius: 4,
                }
              : {
                  background: '#f6f8fa',
                  color: '#333',
                  borderBottomLeftRadius: 4,
                  borderLeft: '3px solid #52c41a',
                }),
          }}
        >
          {isUser ? (
            <Text
              style={{
                color: '#fff',
                fontSize: 13,
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
              }}
            >
              {message.content}
            </Text>
          ) : (
            <SimpleMarkdown
              text={message.content}
              style={{
                fontSize: 13,
                color: '#333',
                lineHeight: 1.6,
              }}
            />
          )}
        </div>
      )}

      <Text
        type="secondary"
        style={{
          fontSize: 10,
          marginTop: 2,
          paddingLeft: isUser ? 0 : 4,
          paddingRight: isUser ? 4 : 0,
          opacity: 0.6,
        }}
      >
        {dayjs(message.timestamp).format('HH:mm')}
      </Text>
    </div>
  );
};
