import React, { useMemo } from 'react';
import { Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { useTranslation } from 'react-i18next';

interface EditorContextMenuProps {
  children: React.ReactNode;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
  onSelectAll?: () => void;
  onDelete?: () => void;
}

export const EditorContextMenu: React.FC<EditorContextMenuProps> = ({
  children,
  onCopy,
  onCut,
  onPaste,
  onSelectAll,
  onDelete,
}) => {
  const { t } = useTranslation();
  const menuItems: MenuProps['items'] = useMemo(
    () => [
      {
        key: 'copy',
        label: t('editor.copyShortcut'),
        onClick: async () => {
          if (onCopy) {
            onCopy();
          } else {
            try {
              const sel = window.getSelection()?.toString();
              if (sel) await navigator.clipboard.writeText(sel);
            } catch { /* ignore */ }
          }
        },
      },
      {
        key: 'cut',
        label: t('editor.cutShortcut'),
        onClick: async () => {
          if (onCut) {
            onCut();
          } else {
            try {
              const sel = window.getSelection()?.toString();
              if (sel) await navigator.clipboard.writeText(sel);
            } catch { /* ignore */ }
          }
        },
      },
      {
        key: 'paste',
        label: t('editor.pasteShortcut'),
        onClick: () => {
          if (onPaste) {
            onPaste();
          }
        },
      },
      { type: 'divider' as const },
      {
        key: 'selectAll',
        label: t('editor.selectAllShortcut'),
        onClick: () => {
          if (onSelectAll) {
            onSelectAll();
          }
        },
      },
      { type: 'divider' as const },
      {
        key: 'delete',
        label: t('common.delete'),
        onClick: () => {
          if (onDelete) {
            onDelete();
          }
        },
      },
    ],
    [onCopy, onCut, onPaste, onSelectAll, onDelete, t]
  );

  return (
    <Dropdown menu={{ items: menuItems }} trigger={['contextMenu']}>
      <div style={{ display: 'contents' }}>
        {children}
      </div>
    </Dropdown>
  );
};
