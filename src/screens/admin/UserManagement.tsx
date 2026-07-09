import React from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Space,
  Typography,
  Popconfirm,
  message,
  Card,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  KeyOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const { Title } = Typography;

interface UserRow {
  id: number;
  username: string;
  email: string | null;
  displayName: string | null;
  status: 'active' | 'disabled';
  roles: Array<{ id: number; name: string }>;
  permissions: string[];
  createdAt: string;
}

interface RoleRow {
  id: number;
  name: string;
  description: string | null;
  isSystem: boolean;
}

export const UserManagement: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [roles, setRoles] = React.useState<RoleRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = React.useState(false);
  const [rolesModalOpen, setRolesModalOpen] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState<UserRow | null>(null);
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [rolesForm] = Form.useForm();

  const loadUsers = async () => {
    setLoading(true);
    try {
      const list = await window.electronAPI.user.list();
      setUsers(list as UserRow[]);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.loadUsersFailed'));
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const list = await window.electronAPI.role.list();
      setRoles(list as RoleRow[]);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.loadRolesFailed'));
    }
  };

  React.useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const handleCreate = async (values: {
    username: string;
    password: string;
    email?: string;
    displayName?: string;
    roleIds?: number[];
  }) => {
    try {
      await window.electronAPI.user.create({
        username: values.username,
        password: values.password,
        email: values.email || undefined,
        displayName: values.displayName || undefined,
        roleIds: values.roleIds || [],
      });
      message.success(t('admin.userCreated'));
      setModalOpen(false);
      createForm.resetFields();
      await loadUsers();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.createUserFailed'));
    }
  };

  const handleEdit = (user: UserRow) => {
    setCurrentUser(user);
    editForm.setFieldsValue({
      email: user.email || '',
      displayName: user.displayName || '',
      status: user.status,
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (values: {
    email?: string;
    displayName?: string;
    status: 'active' | 'disabled';
  }) => {
    if (!currentUser) return;
    try {
      await window.electronAPI.user.update({
        id: currentUser.id,
        email: values.email || undefined,
        displayName: values.displayName || undefined,
        status: values.status,
      });
      message.success(t('admin.userUpdated'));
      setEditModalOpen(false);
      await loadUsers();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.updateUserFailed'));
    }
  };

  const handleResetPassword = (user: UserRow) => {
    setCurrentUser(user);
    passwordForm.resetFields();
    setPasswordModalOpen(true);
  };

  const handleResetPasswordSubmit = async (values: { newPassword: string }) => {
    if (!currentUser) return;
    try {
      await window.electronAPI.user.resetPassword({
        userId: currentUser.id,
        newPassword: values.newPassword,
      });
      message.success(t('admin.passwordReset'));
      setPasswordModalOpen(false);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.resetPasswordFailed'));
    }
  };

  const handleSetRoles = (user: UserRow) => {
    setCurrentUser(user);
    rolesForm.setFieldsValue({
      roleIds: user.roles.map((r) => r.id),
    });
    setRolesModalOpen(true);
  };

  const handleSetRolesSubmit = async (values: { roleIds: number[] }) => {
    if (!currentUser) return;
    try {
      await window.electronAPI.user.setRoles({
        userId: currentUser.id,
        roleIds: values.roleIds,
      });
      message.success(t('admin.rolesUpdated'));
      setRolesModalOpen(false);
      await loadUsers();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.setRolesFailed'));
    }
  };

  const handleDelete = async (user: UserRow) => {
    try {
      await window.electronAPI.user.delete(user.id);
      message.success(t('admin.userDeleted'));
      await loadUsers();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.deleteUserFailed'));
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: t('auth.username'), dataIndex: 'username' },
    {
      title: t('launcher.displayName'),
      dataIndex: 'displayName',
      render: (v: string | null) => v || '-',
    },
    {
      title: t('launcher.email'),
      dataIndex: 'email',
      render: (v: string | null) => v || '-',
    },
    {
      title: t('admin.status'),
      dataIndex: 'status',
      render: (status: 'active' | 'disabled') =>
        status === 'active' ? (
          <Tag color="green">{t('admin.normal')}</Tag>
        ) : (
          <Tag color="red">{t('admin.disabled')}</Tag>
        ),
    },
    {
      title: t('admin.roles'),
      dataIndex: 'roles',
      render: (roles: Array<{ id: number; name: string }>) =>
        roles.length > 0 ? (
          roles.map((r) => (
            <Tag color="blue" key={r.id}>
              {r.name}
            </Tag>
          ))
        ) : (
          <Tag>{t('admin.noRoles')}</Tag>
        ),
    },
    {
      title: t('admin.createdAt'),
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: t('admin.operations'),
      width: 320,
      render: (_: unknown, record: UserRow) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            {t('common.edit')}
          </Button>
          <Button
            size="small"
            icon={<KeyOutlined />}
            onClick={() => handleResetPassword(record)}
          >
            {t('admin.resetPassword')}
          </Button>
          <Button
            size="small"
            icon={<TeamOutlined />}
            onClick={() => handleSetRoles(record)}
          >
            {t('admin.roles')}
          </Button>
          <Popconfirm
            title={t('admin.confirmDeleteTitle')}
            description={t('admin.confirmDeleteUserWithName', { name: record.username })}
            onConfirm={() => handleDelete(record)}
            okText={t('common.delete')}
            cancelText={t('common.cancel')}
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              {t('common.delete')}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}>
      <Card>
        <Space
          style={{
            justifyContent: 'space-between',
            width: '100%',
            marginBottom: 16,
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            {t('admin.userManagement')}
          </Title>
          <Space>
            <Button onClick={() => navigate('/')}>{t('auth.backToHome')}</Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                createForm.resetFields();
                setModalOpen(true);
              }}
            >
              {t('admin.createUser')}
            </Button>
          </Space>
        </Space>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 20 }}
        />
      </Card>

      {/* 新建用户弹窗 */}
      <Modal
        title={t('admin.createUser')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="username"
            label={t('auth.username')}
            rules={[
              { required: true, message: t('auth.enterUsername') },
              { min: 3, max: 20, message: t('admin.usernameLengthError') },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label={t('auth.password')}
            rules={[
              { required: true, message: t('auth.enterPassword') },
              { min: 6, max: 32, message: t('launcher.passwordLengthError') },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item name="email" label={t('admin.emailOptional')}>
            <Input />
          </Form.Item>
          <Form.Item name="displayName" label={t('admin.displayNameOptional')}>
            <Input />
          </Form.Item>
          <Form.Item name="roleIds" label={t('admin.roles')}>
            <Select
              mode="multiple"
              placeholder={t('admin.selectRolesMultiple')}
              options={roles.map((r) => ({
                label: `${r.name}${r.isSystem ? t('admin.systemSuffix') : ''}`,
                value: r.id,
              }))}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit">
                {t('admin.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑用户弹窗 */}
      <Modal
        title={t('admin.editUser', { name: currentUser?.username ?? '' })}
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item name="email" label={t('launcher.email')}>
            <Input />
          </Form.Item>
          <Form.Item name="displayName" label={t('launcher.displayName')}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label={t('admin.status')} rules={[{ required: true }]}>
            <Select
              options={[
                { label: t('admin.normal'), value: 'active' },
                { label: t('admin.disabled'), value: 'disabled' },
              ]}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setEditModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit">
                {t('common.save')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 重置密码弹窗 */}
      <Modal
        title={t('admin.resetPasswordWithName', { name: currentUser?.username ?? '' })}
        open={passwordModalOpen}
        onCancel={() => setPasswordModalOpen(false)}
        footer={null}
      >
        <Form form={passwordForm} layout="vertical" onFinish={handleResetPasswordSubmit}>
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
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setPasswordModalOpen(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit">
                {t('admin.reset')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 设置角色弹窗 */}
      <Modal
        title={t('admin.setRolesWithName', { name: currentUser?.username ?? '' })}
        open={rolesModalOpen}
        onCancel={() => setRolesModalOpen(false)}
        footer={null}
      >
        <Form form={rolesForm} layout="vertical" onFinish={handleSetRolesSubmit}>
          <Form.Item name="roleIds" label={t('admin.roles')}>
            <Select
              mode="multiple"
              placeholder={t('admin.selectRoles')}
              options={roles.map((r) => ({
                label: `${r.name}${r.isSystem ? t('admin.systemSuffix') : ''}`,
                value: r.id,
              }))}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setRolesModalOpen(false)}>{t('common.cancel')}</Button>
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
