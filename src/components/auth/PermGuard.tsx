import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/authStore';

export const PermGuard: React.FC<{
  perm: string;
  children: React.ReactNode;
}> = ({ perm, children }) => {
  const { t } = useTranslation();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const navigate = useNavigate();

  if (!hasPermission(perm)) {
    return (
      <Result
        status="403"
        title={t('auth.noPermissionTitle')}
        subTitle={t('auth.noPermissionDescContact')}
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            {t('auth.backToHome')}
          </Button>
        }
      />
    );
  }

  return <>{children}</>;
};
