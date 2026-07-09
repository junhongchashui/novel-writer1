import React, { useState } from 'react';
import { Typography } from 'antd';
import { CaretDownOutlined, CaretRightOutlined } from '@ant-design/icons';
import type { Thought } from '../../types/message';
import { SimpleMarkdown } from './SimpleMarkdown';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;

interface ThoughtBlockProps {
  thoughts: Thought[];
}

export const ThoughtBlock: React.FC<ThoughtBlockProps> = ({ thoughts }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!thoughts || thoughts.length === 0) return null;

  const fullText = thoughts.map((thought) => thought.text).join('\n\n');
  const previewText = fullText.slice(0, 100).replace(/\n/g, ' ');
  const hasMore = fullText.length > 100;

  return (
    <div
      style={{
        marginBottom: 6,
        borderLeft: '3px solid #722ed1',
        borderRadius: '0 6px 6px 0',
        overflow: 'hidden',
        background: expanded ? '#f9f0ff' : '#faf5ff',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '5px 10px',
          cursor: hasMore ? 'pointer' : 'default',
          userSelect: 'none',
        }}
        onClick={() => hasMore && setExpanded(!expanded)}
      >
        <Text
          style={{
            fontSize: 11,
            marginRight: 6,
            color: '#722ed1',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {hasMore && (expanded ? <CaretDownOutlined /> : <CaretRightOutlined />)}
        </Text>
        <Text
          style={{
            fontSize: 11,
            color: '#722ed1',
            fontWeight: 600,
            fontStyle: 'italic',
            marginRight: 8,
            whiteSpace: 'nowrap',
          }}
        >
          ✻ {t('chat.thinkingProcess')}
        </Text>
        {!expanded && previewText && (
          <Text
            style={{
              fontSize: 11,
              color: '#874d00',
              fontStyle: 'italic',
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              opacity: 0.7,
            }}
          >
            {previewText}
            {hasMore ? '...' : ''}
          </Text>
        )}
        {thoughts.length > 1 && (
          <Text
            style={{
              fontSize: 10,
              color: '#722ed1',
              opacity: 0.6,
              marginLeft: 'auto',
              whiteSpace: 'nowrap',
            }}
          >
            {t('chat.thoughtSegments', { count: thoughts.length })}
          </Text>
        )}
      </div>

      {expanded && (
        <div
          style={{
            padding: '4px 12px 8px 14px',
            maxHeight: '400px',
            overflowY: 'auto',
          }}
        >
          {thoughts.map((thought, idx) => (
            <div
              key={thought.id}
              style={{
                marginTop: idx === 0 ? 0 : 10,
                paddingTop: idx === 0 ? 0 : 10,
                borderTop: idx === 0 ? 'none' : '1px dashed #d3adf7',
              }}
            >
              <SimpleMarkdown
                text={thought.text}
                style={{
                  fontSize: 12,
                  color: '#595959',
                  lineHeight: 1.7,
                  fontStyle: 'italic',
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
