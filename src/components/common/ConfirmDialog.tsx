import React from 'react';
import { Modal } from 'antd';
import i18n from '../../i18n';

export function showConfirm(title: string, content: string): Promise<boolean> {
  return new Promise((resolve) => {
    Modal.confirm({
      title,
      content,
      okText: i18n.t('common.confirm'),
      cancelText: i18n.t('common.cancel'),
      centered: true,
      onOk: () => {
        resolve(true);
      },
      onCancel: () => {
        resolve(false);
      },
    });
  });
}
