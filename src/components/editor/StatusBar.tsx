import React from 'react';
import { Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { formatWordCount } from '../../utils/format';

const { Text } = Typography;

interface StatusBarProps {
  totalWords: number;
  chapterWords: number;
  cursorLine: number;
  cursorColumn: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  totalWords,
  chapterWords,
  cursorLine,
  cursorColumn,
}) => {
  const { t } = useTranslation();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '4px 16px',
        borderTop: '1px solid #f0f0f0',
        background: '#fafafa',
      }}
    >
      <Space size={16}>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {t('editor.totalWords')}: {totalWords.toLocaleString()}
        </Text>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {t('editor.thisChapter')}: {formatWordCount(chapterWords)}
        </Text>
      </Space>
      <Text type="secondary" style={{ fontSize: 12 }}>
        {t('editor.lineColumn', { line: cursorLine, column: cursorColumn })}
      </Text>
    </div>
  );
};
