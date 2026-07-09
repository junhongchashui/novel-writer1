import React from 'react';
import { Segmented, Tooltip } from 'antd';
import { useTranslation } from 'react-i18next';
import type { AgentMode } from '../../types/tool';
import { AGENT_MODES } from '../../consts/modes';

interface ModeSwitchProps {
  mode: AgentMode;
  onChange: (mode: AgentMode) => void;
}

export const ModeSwitch: React.FC<ModeSwitchProps> = ({ mode, onChange }) => {
  const { t } = useTranslation();
  const options = AGENT_MODES.map((m) => ({
    label: (
      <Tooltip title={t(m.descriptionKey)} mouseEnterDelay={0.4}>
        <span>{t(m.labelKey)}</span>
      </Tooltip>
    ),
    value: m.value,
  }));

  return (
    <Segmented
      value={mode}
      onChange={(v) => onChange(v as AgentMode)}
      options={options}
      size="small"
    />
  );
};
