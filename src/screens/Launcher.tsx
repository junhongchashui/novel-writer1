import React from 'react';
import { Button, Empty, Typography, Space, Row, Col, message, Dropdown, Modal, Form, Input, Avatar } from 'antd';
import {
  PlusOutlined,
  ImportOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  KeyOutlined,
  TeamOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useProjectStore } from '../stores/projectStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useAuthStore } from '../stores/authStore';
import { ProjectCard } from '../components/project/ProjectCard';
import { CreateDialog } from '../components/project/CreateDialog';
import { ImportDialog, type ImportPayload } from '../components/project/ImportDialog';
import { showConfirm } from '../components/common/ConfirmDialog';
import { importProject } from '../services/file/importService';
import type { ImportResult } from '../services/file/importService';

const { Title } = Typography;

export const Launcher: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const projects = useProjectStore((s) => s.projects);
  const loadProjects = useProjectStore((s) => s.loadProjects);
  const createProject = useProjectStore((s) => s.createProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const renameProject = useProjectStore((s) => s.renameProject);
  const openProject = useProjectStore((s) => s.openProject);

  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const changePassword = useAuthStore((s) => s.changePassword);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [pwdOpen, setPwdOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [pwdForm] = Form.useForm();
  const [profileForm] = Form.useForm();

  React.useEffect(() => {
    loadProjects();
    // 用户已登录（RouteGuard 保证），此时加载设置安全
    void useSettingsStore.getState().loadSettings();
  }, [loadProjects]);

  const handleOpenProject = async (id: number): Promise<void> => {
    await openProject(id);
    navigate(`/workspace/${id}`);
  };

  const handleDeleteProject = async (id: number): Promise<void> => {
    const confirmed = await showConfirm(t('launcher.confirmDeleteTitle'), t('launcher.confirmDeleteContent'));
    if (confirmed) {
      await deleteProject(id);
      message.success(t('launcher.projectDeleted'));
    }
  };

  const handleRename = async (id: number, name: string): Promise<void> => {
    await renameProject(id, name);
    message.success(t('launcher.projectRenamed'));
  };

  const handleCreate = async (name: string): Promise<void> => {
    await createProject(name);
    setCreateOpen(false);
    message.success(t('launcher.projectCreated'));
  };

  const performImport = async (payload: ImportPayload): Promise<void> => {
    setImporting(true);
    try {
      let arrayBuffer: ArrayBuffer | null = null;

      if (payload.file) {
        arrayBuffer = await payload.file.arrayBuffer();
      } else if (payload.filePath) {
        try {
          const res = await fetch(`file://${payload.filePath}`);
          arrayBuffer = await res.arrayBuffer();
        } catch {
          try {
            await window.electronAPI.project.import(payload.filePath);
            setImportOpen(false);
            message.success(t('launcher.projectImported'));
            await loadProjects();
            return;
          } catch {
            throw new Error(t('launcher.cannotReadFile'));
          }
        }
      }

      if (!arrayBuffer) {
        throw new Error(t('launcher.noFileSelected'));
      }

      const result: ImportResult = await importProject(arrayBuffer);
      await createProject(result.name);
      const state = useProjectStore.getState();
      const newProject = state.projects.find((p) => p.name === result.name && Date.now() - new Date(p.created_at).getTime() < 5000);
      const projectId = newProject?.id ?? state.currentProject?.id;

      if (projectId) {
        for (const vol of result.volumes) {
          await window.electronAPI.volume.create(projectId, vol.title);
          const volumes = await window.electronAPI.volume.listByProject(projectId);
          const newVolume = volumes[volumes.length - 1];
          if (newVolume) {
            for (const ch of vol.chapters) {
              await window.electronAPI.chapter.create(newVolume.id, ch.title);
              const chapters = await window.electronAPI.chapter.listByProject(projectId);
              const newChapter = chapters[chapters.length - 1];
              if (newChapter) {
                await window.electronAPI.chapter.update(newChapter.id, { content: ch.content });
              }
            }
          }
        }
      }

      setImportOpen(false);
      message.success(t('launcher.projectImported'));
      await loadProjects();
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(`${t('launcher.importFailed')}: ${errMsg}`);
    } finally {
      setImporting(false);
    }
  };

  const handleImport = async (payload: ImportPayload): Promise<void> => {
    await performImport(payload);
  };

  const handleLogout = async (): Promise<void> => {
    const confirmed = await showConfirm(t('launcher.confirmLogoutTitle'), t('launcher.confirmLogoutContent'));
    if (confirmed) {
      await logout();
      navigate('/login', { replace: true });
    }
  };

  const handlePwdSubmit = async (values: {
    oldPassword: string;
    newPassword: string;
  }): Promise<void> => {
    try {
      await changePassword(values.oldPassword, values.newPassword);
      message.success(t('launcher.passwordChanged'));
      setPwdOpen(false);
      pwdForm.resetFields();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('launcher.changePasswordFailed'));
    }
  };

  const handleProfileSubmit = async (values: {
    email?: string;
    displayName?: string;
  }): Promise<void> => {
    try {
      await updateProfile({
        email: values.email || undefined,
        displayName: values.displayName || undefined,
      });
      message.success(t('launcher.profileUpdated'));
      setProfileOpen(false);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('launcher.updateProfileFailed'));
    }
  };

  const openProfile = (): void => {
    profileForm.setFieldsValue({
      email: user?.email || '',
      displayName: user?.displayName || '',
    });
    setProfileOpen(true);
  };

  const userMenuItems = [
    {
      key: 'profile',
      label: t('launcher.editProfile'),
      icon: <UserOutlined />,
      onClick: openProfile,
    },
    {
      key: 'password',
      label: t('launcher.changePassword'),
      icon: <KeyOutlined />,
      onClick: () => {
        pwdForm.resetFields();
        setPwdOpen(true);
      },
    },
    ...(hasPermission('user:manage')
      ? [
          {
            key: 'users',
            label: t('launcher.userManagement'),
            icon: <TeamOutlined />,
            onClick: () => navigate('/admin/users'),
          },
        ]
      : []),
    ...(hasPermission('role:manage')
      ? [
          {
            key: 'roles',
            label: t('launcher.roleManagement'),
            icon: <SafetyOutlined />,
            onClick: () => navigate('/admin/roles'),
          },
        ]
      : []),
    { type: 'divider' as const },
    {
      key: 'logout',
      label: t('launcher.logout'),
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '24px 32px 0',
        }}
      >
        <Title level={2} style={{ margin: 0 }}>
          {t('app.name')}
        </Title>
        <Space size="middle" align="center">
          <SettingOutlined
            style={{ fontSize: 22, cursor: 'pointer' }}
            onClick={() => navigate('/settings')}
          />
          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
            trigger={['click']}
          >
            <Space style={{ cursor: 'pointer' }}>
              <Avatar size="small" icon={<UserOutlined />} />
              <span>{user?.displayName || user?.username || t('launcher.user')}</span>
            </Space>
          </Dropdown>
        </Space>
      </div>

      <div style={{ padding: '16px 32px' }}>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            {t('launcher.newProject')}
          </Button>
          <Button
            icon={<ImportOutlined />}
            onClick={() => setImportOpen(true)}
            loading={importing}
            disabled={importing}
          >
            {importing ? t('launcher.importing') : t('launcher.importProject')}
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, padding: '0 32px 32px', overflow: 'auto' }}>
        {projects.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <Empty description={t('launcher.noProjects')}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
                {t('launcher.newProject')}
              </Button>
            </Empty>
          </div>
        ) : (
          <Row gutter={[16, 16]}>
            {projects.map((project) => (
              <Col key={project.id}>
                <ProjectCard
                  project={project}
                  onOpen={() => handleOpenProject(project.id)}
                  onDelete={() => handleDeleteProject(project.id)}
                  onRename={(name) => handleRename(project.id, name)}
                />
              </Col>
            ))}
          </Row>
        )}
      </div>

      <CreateDialog
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreate}
      />
      <ImportDialog
        open={importOpen}
        onCancel={() => setImportOpen(false)}
        onImport={handleImport}
      />

      <Modal
        title={t('launcher.changePassword')}
        open={pwdOpen}
        onCancel={() => setPwdOpen(false)}
        footer={null}
      >
        <Form form={pwdForm} layout="vertical" onFinish={handlePwdSubmit}>
          <Form.Item
            name="oldPassword"
            label={t('launcher.oldPassword')}
            rules={[{ required: true, message: t('launcher.enterOldPassword') }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label={t('launcher.newPassword')}
            rules={[
              { required: true, message: t('launcher.enterNewPassword') },
              { min: 6, max: 32, message: t('launcher.passwordLengthError') },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label={t('launcher.confirmNewPassword')}
            dependencies={['newPassword']}
            rules={[
              { required: true, message: t('launcher.confirmNewPasswordRequired') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('launcher.passwordMismatch')));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setPwdOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit">
                {t('launcher.confirmChange')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={t('launcher.editProfile')}
        open={profileOpen}
        onCancel={() => setProfileOpen(false)}
        footer={null}
      >
        <Form form={profileForm} layout="vertical" onFinish={handleProfileSubmit}>
          <Form.Item label={t('launcher.username')}>
            <Input disabled value={user?.username} />
          </Form.Item>
          <Form.Item name="displayName" label={t('launcher.displayName')}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label={t('launcher.email')}>
            <Input />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setProfileOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit">
                {t('common.save')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
