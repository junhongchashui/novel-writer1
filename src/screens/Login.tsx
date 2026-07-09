import React from 'react';
import { Card, Form, Input, Button, Tabs, Typography, Alert, Space } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../stores/authStore';

const { Title, Text } = Typography;

export const Login: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'login' | 'register'>('login');

  const hasAnyUser = useAuthStore((s) => s.hasAnyUser);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  React.useEffect(() => {
    // 系统无用户时默认显示注册 Tab
    if (!hasAnyUser) {
      setActiveTab('register');
    }
  }, [hasAnyUser]);

  const handleLogin = async (values: {
    username: string;
    password: string;
  }): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await login(values.username, values.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: {
    username: string;
    password: string;
    confirmPassword: string;
    email?: string;
    displayName?: string;
  }): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await register({
        username: values.username,
        password: values.password,
        email: values.email || undefined,
        displayName: values.displayName || undefined,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.registerFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Card style={{ width: 420, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={3} style={{ margin: 0 }}>
              {t('app.name')}
            </Title>
            <Text type="secondary">{t('auth.appSubtitle')}</Text>
          </div>

          {!hasAnyUser && (
            <Alert
              type="info"
              showIcon
              message={t('auth.firstLaunch')}
              description={t('auth.firstLaunchDesc')}
            />
          )}

          {error && <Alert type="error" showIcon message={error} closable onClose={() => setError(null)} />}

          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as 'login' | 'register')}
            centered
            items={[
              {
                key: 'login',
                label: t('auth.login'),
                children: (
                  <Form
                    form={loginForm}
                    layout="vertical"
                    onFinish={handleLogin}
                    requiredMark={false}
                  >
                    <Form.Item
                      name="username"
                      label={t('auth.username')}
                      rules={[{ required: true, message: t('auth.enterUsername') }]}
                    >
                      <Input prefix={<UserOutlined />} placeholder={t('auth.usernamePlaceholder')} />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      label={t('auth.password')}
                      rules={[{ required: true, message: t('auth.enterPassword') }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder={t('auth.passwordPlaceholder')} />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0 }}>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        block
                      >
                        {t('auth.login')}
                      </Button>
                    </Form.Item>
                  </Form>
                ),
              },
              {
                key: 'register',
                label: t('auth.register'),
                children: (
                  <Form
                    form={registerForm}
                    layout="vertical"
                    onFinish={handleRegister}
                    requiredMark={false}
                  >
                    <Form.Item
                      name="username"
                      label={t('auth.username')}
                      rules={[
                        { required: true, message: t('auth.enterUsername') },
                        { min: 3, max: 20, message: t('auth.usernameLengthError') },
                      ]}
                    >
                      <Input prefix={<UserOutlined />} placeholder={t('auth.usernamePlaceholder')} />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      label={t('auth.password')}
                      rules={[
                        { required: true, message: t('auth.enterPassword') },
                        { min: 6, max: 32, message: t('launcher.passwordLengthError') },
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder={t('auth.passwordPlaceholder')} />
                    </Form.Item>
                    <Form.Item
                      name="confirmPassword"
                      label={t('auth.confirmPassword')}
                      dependencies={['password']}
                      rules={[
                        { required: true, message: t('auth.enterConfirmPassword') },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error(t('launcher.passwordMismatch')));
                          },
                        }),
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder={t('auth.confirmPassword')} />
                    </Form.Item>
                    <Form.Item name="email" label={t('auth.emailOptional')}>
                      <Input prefix={<MailOutlined />} placeholder="email@example.com" />
                    </Form.Item>
                    <Form.Item name="displayName" label={t('auth.displayNameOptional')}>
                      <Input placeholder={t('auth.nicknamePlaceholder')} />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0 }}>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        block
                      >
                        {t('auth.register')}
                      </Button>
                    </Form.Item>
                  </Form>
                ),
              },
            ]}
          />
        </Space>
      </Card>
    </div>
  );
};
