import React, { useState } from 'react';
import { Button, Input, Tag, Progress, Collapse, Typography, Space } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  SafetyCertificateOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import type { ApprovalRequest } from '../../services/agent/approvalManager';
import { resolveApproval } from '../../services/agent/approvalManager';
import { SimpleMarkdown } from './SimpleMarkdown';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;
const { TextArea } = Input;

interface ApprovalCardProps {
  request: ApprovalRequest;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({ request }) => {
  const { t } = useTranslation();
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [resolved, setResolved] = useState<'approved' | 'rejected' | null>(null);

  const isPlan = request.type === 'plan';
  const accentColor = isPlan ? '#1677ff' : '#fa8c16';
  const accentBg = isPlan ? '#e6f4ff' : '#fff7e6';

  const handleApprove = (): void => {
    if (resolved) return;
    setResolved('approved');
    resolveApproval({ approved: true });
  };

  const handleReject = (): void => {
    if (resolved) return;
    if (!showRejectInput) {
      setShowRejectInput(true);
      return;
    }
    setResolved('rejected');
    resolveApproval({ approved: false, feedback: feedback.trim() || t('chat.noFeedback') });
  };

  const typeLabel = isPlan ? t('chat.writingPlan') : t('chat.contentAudit');
  const TypeIcon = isPlan ? SafetyCertificateOutlined : AuditOutlined;

  return (
    <div
      style={{
        margin: '8px 0',
        padding: 0,
        border: `1px solid ${accentColor}40`,
        borderLeft: `4px solid ${accentColor}`,
        borderRadius: 8,
        background: accentBg,
        overflow: 'hidden',
        opacity: resolved ? 0.6 : 1,
      }}
    >
      <div style={{ padding: '10px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <TypeIcon style={{ color: accentColor, fontSize: 16 }} />
          <Text strong style={{ fontSize: 13 }}>
            {request.title}
          </Text>
          <Tag color={isPlan ? 'blue' : 'orange'} style={{ marginLeft: 'auto', fontSize: 11 }}>
            {typeLabel}
          </Tag>
        </div>

        <Text style={{ fontSize: 13, color: '#333', display: 'block', marginBottom: 8 }}>
          {request.summary}
        </Text>

        {!isPlan && typeof request.score === 'number' && (
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
              <Text type="secondary" style={{ fontSize: 11 }}>
                {t('chat.auditScore')}
              </Text>
              <Text strong style={{ fontSize: 12, color: request.score >= 75 ? '#52c41a' : request.score >= 60 ? '#faad14' : '#ff4d4f' }}>
                {request.score}/100
              </Text>
            </div>
            <Progress
              percent={request.score}
              size="small"
              strokeColor={request.score >= 75 ? '#52c41a' : request.score >= 60 ? '#faad14' : '#ff4d4f'}
              showInfo={false}
            />
          </div>
        )}

        {request.details && (
          <Collapse
            ghost
            size="small"
            style={{ marginBottom: 8 }}
            items={[
              {
                key: 'details',
                label: <Text type="secondary" style={{ fontSize: 12 }}>{t('chat.viewDetails')}</Text>,
                children: (
                  <SimpleMarkdown
                    text={request.details}
                    style={{ fontSize: 12, color: '#555', lineHeight: 1.5 }}
                  />
                ),
              },
            ]}
          />
        )}

        {!resolved && (
          <Space style={{ width: '100%' }} direction="vertical" size={8}>
            {showRejectInput ? (
              <>
                <TextArea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder={t('chat.rejectReasonPlaceholder')}
                  autoSize={{ minRows: 2, maxRows: 4 }}
                  style={{ fontSize: 12 }}
                />
                <Space>
                  <Button
                    size="small"
                    type="primary"
                    danger
                    icon={<CloseCircleOutlined />}
                    onClick={handleReject}
                    disabled={!feedback.trim()}
                  >
                    {t('chat.confirmReject')}
                  </Button>
                  <Button
                    size="small"
                    onClick={() => {
                      setShowRejectInput(false);
                      setFeedback('');
                    }}
                  >
                    {t('common.cancel')}
                  </Button>
                </Space>
              </>
            ) : (
              <Space>
                <Button
                  size="small"
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  style={{ background: '#52c41a', borderColor: '#52c41a' }}
                  onClick={handleApprove}
                >
                  {t('chat.approve')}
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<CloseCircleOutlined />}
                  onClick={handleReject}
                >
                  {t('chat.reject')}
                </Button>
              </Space>
            )}
          </Space>
        )}

        {resolved === 'approved' && (
          <Text type="success" style={{ fontSize: 12 }}>
            <CheckCircleOutlined /> {t('chat.approved')}
          </Text>
        )}
        {resolved === 'rejected' && (
          <Text type="danger" style={{ fontSize: 12 }}>
            <CloseCircleOutlined /> {t('chat.rejected')}
          </Text>
        )}
      </div>
    </div>
  );
};
