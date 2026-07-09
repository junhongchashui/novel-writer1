import React, { useState } from 'react';
import { Typography } from 'antd';
import {
  CaretDownOutlined,
  CaretRightOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import type { ToolCall } from '../../types/message';

const { Text } = Typography;

interface ToolCallCardProps {
  toolCall: ToolCall;
}

const STATUS_CONFIG: Record<
  ToolCall['status'],
  { color: string; icon: React.ReactNode; labelKey: string }
> = {
  pending: { color: '#8c8c8c', icon: <LoadingOutlined />, labelKey: 'chat.toolStatusPending' },
  running: { color: '#1677ff', icon: <LoadingOutlined spin />, labelKey: 'chat.toolStatusRunning' },
  done: { color: '#52c41a', icon: <CheckCircleFilled />, labelKey: 'chat.toolStatusDone' },
  error: { color: '#ff4d4f', icon: <CloseCircleFilled />, labelKey: 'chat.toolStatusError' },
};

const TOOL_LABEL_KEYS: Record<string, string> = {
  write: 'chat.toolWrite',
  edit: 'chat.toolEdit',
  outline: 'chat.toolOutline',
  search: 'chat.toolSearch',
  read: 'chat.toolRead',
  suggest: 'chat.toolSuggest',
};

function formatFullContent(toolCall: ToolCall): { args: string; result: string } {
  let argsStr = '';
  try {
    argsStr = JSON.stringify(toolCall.arguments, null, 2);
  } catch {
    argsStr = String(toolCall.arguments);
  }
  const resultStr = toolCall.result || '';
  return { args: argsStr, result: resultStr };
}

export const ToolCallCard: React.FC<ToolCallCardProps> = ({ toolCall }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const statusConfig = STATUS_CONFIG[toolCall.status];
  const { args, result } = formatFullContent(toolCall);
  const hasDetails = Boolean(args || result);

  const formatArgsSummary = (name: string, argsObj: Record<string, unknown>): string => {
    const label = t(TOOL_LABEL_KEYS[name] || name);
    const parts: string[] = [];

    switch (name) {
      case 'write': {
        if (argsObj.chapterId) parts.push(`${t('chat.toolChapter')}#${argsObj.chapterId}`);
        if (argsObj.title) parts.push(`"${String(argsObj.title).slice(0, 20)}"`);
        break;
      }
      case 'edit': {
        if (argsObj.chapterId) parts.push(`${t('chat.toolChapter')}#${argsObj.chapterId}`);
        if (argsObj.operation) parts.push(String(argsObj.operation));
        break;
      }
      case 'outline': {
        if (argsObj.action) parts.push(String(argsObj.action));
        if (argsObj.title) parts.push(`"${String(argsObj.title).slice(0, 20)}"`);
        if (argsObj.volumeId) parts.push(`${t('chat.toolVolume')}#${argsObj.volumeId}`);
        break;
      }
      case 'search': {
        if (argsObj.query) parts.push(`"${String(argsObj.query).slice(0, 30)}"`);
        break;
      }
      case 'read': {
        if (argsObj.chapterId) parts.push(`${t('chat.toolChapter')}#${argsObj.chapterId}`);
        break;
      }
      default: {
        const keys = Object.keys(argsObj).slice(0, 2);
        keys.forEach((k) => parts.push(`${k}=${String(argsObj[k]).slice(0, 15)}`));
      }
    }

    return parts.length > 0 ? `${label}(${parts.join(', ')})` : label;
  };

  return (
    <div
      style={{
        marginBottom: 4,
        borderLeft: '3px solid #1677ff',
        borderRadius: '0 6px 6px 0',
        background: expanded ? '#e6f4ff' : '#f0f7ff',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '5px 10px',
          cursor: hasDetails ? 'pointer' : 'default',
          userSelect: 'none',
          gap: 6,
        }}
        onClick={() => hasDetails && setExpanded(!expanded)}
      >
        <Text
          style={{
            fontSize: 11,
            color: '#1677ff',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          {hasDetails && (expanded ? <CaretDownOutlined /> : <CaretRightOutlined />)}
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: statusConfig.color,
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          {statusConfig.icon}
        </Text>

        <Text
          strong
          style={{
            fontSize: 12,
            color: '#1677ff',
            flexShrink: 0,
          }}
        >
          {t(TOOL_LABEL_KEYS[toolCall.name] || toolCall.name)}
        </Text>

        <Text
          style={{
            fontSize: 11,
            color: '#595959',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {formatArgsSummary(toolCall.name, toolCall.arguments)}
        </Text>

        <Text
          style={{
            fontSize: 10,
            color: statusConfig.color,
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          {t(statusConfig.labelKey)}
        </Text>
      </div>

      {expanded && hasDetails && (
        <div
          style={{
            padding: '4px 12px 8px 14px',
            maxHeight: '300px',
            overflowY: 'auto',
          }}
        >
          {args && (
            <div style={{ marginBottom: 6 }}>
              <Text
                style={{
                  fontSize: 10,
                  color: '#8c8c8c',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {t('chat.toolParams')}
              </Text>
              <pre
                style={{
                  margin: '2px 0 0',
                  fontSize: 11,
                  background: 'rgba(0,0,0,0.04)',
                  padding: 6,
                  borderRadius: 4,
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'monospace',
                  color: '#333',
                }}
              >
                {args}
              </pre>
            </div>
          )}

          {result && (
            <div>
              <Text
                style={{
                  fontSize: 10,
                  color: '#8c8c8c',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {t('chat.toolResultLabel')}
              </Text>
              <pre
                style={{
                  margin: '2px 0 0',
                  fontSize: 11,
                  background: 'rgba(0,0,0,0.04)',
                  padding: 6,
                  borderRadius: 4,
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'monospace',
                  color: '#333',
                  maxHeight: '200px',
                }}
              >
                {result}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
