import React from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Checkbox,
  Tag,
  Space,
  Typography,
  Popconfirm,
  message,
  Card,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SafetyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const { Title } = Typography;

interface RoleRow {
  id: number;
  name: string;
  description: string | null;
  isSystem: boolean;
  createdAt: string;
}

interface PermissionRow {
  id: number;
  code: string;
  name: string;
  description: string | null;
  category: string;
}

export const RoleManagement: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [roles, setRoles] = React.useState<RoleRow[]>([]);
  const [permissions, setPermissions] = React.useState<PermissionRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [permModalOpen, setPermModalOpen] = React.useState(false);
  const [currentRole, setCurrentRole] = React.useState<RoleRow | null>(null);
  const [createRoleForm] = Form.useForm();
  const [editRoleForm] = Form.useForm();
  const [permForm] = Form.useForm();

  const loadRoles = async () => {
    setLoading(true);
    try {
      const list = await window.electronAPI.role.list();
      setRoles(list as RoleRow[]);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.loadRolesFailed'));
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async () => {
    try {
      const list = await window.electronAPI.permission.list();
      setPermissions(list as PermissionRow[]);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.loadPermissionsFailed'));
    }
  };

  React.useEffect(() => {
    loadRoles();
    loadPermissions();
  }, []);

  const handleCreate = async (values: { name: string; description?: string }) => {
    try {
      await window.electronAPI.role.create({
        name: values.name,
        description: values.description,
      });
      message.success(t('admin.roleCreated'));
      setModalOpen(false);
      createRoleForm.resetFields();
      await loadRoles();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.createRoleFailed'));
    }
  };

  const handleEdit = (role: RoleRow) => {
    setCurrentRole(role);
    editRoleForm.setFieldsValue({
      name: role.name,
      description: role.description || '',
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (values: { name: string; description?: string }) => {
    if (!currentRole) return;
    try {
      await window.electronAPI.role.update({
        id: currentRole.id,
        description: values.description,
      });
      message.success(t('admin.roleUpdated'));
      setEditModalOpen(false);
      await loadRoles();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.updateRoleFailed'));
    }
  };

  const handleSetPermissions = async (role: RoleRow) => {
    setCurrentRole(role);
    try {
      const permIds = await window.electronAPI.role.getPermissions(role.id);
      permForm.setFieldsValue({ permissionIds: permIds });
      setPermModalOpen(true);
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.loadPermissionsFailed'));
    }
  };

  const handleSetPermissionsSubmit = async (values: { permissionIds: number[] }) => {
    if (!currentRole) return;
    try {
      await window.electronAPI.role.setPermissions({
        roleId: currentRole.id,
        permissionIds: values.permissionIds,
      });
      message.success(t('admin.permissionsUpdated'));
      setPermModalOpen(false);
      await loadRoles();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.setPermissionsFailed'));
    }
  };

  const handleDelete = async (role: RoleRow) => {
    try {
      await window.electronAPI.role.delete(role.id);
      message.success(t('admin.roleDeleted'));
      await loadRoles();
    } catch (err) {
      message.error(err instanceof Error ? err.message : t('admin.deleteRoleFailed'));
    }
  };

  // 按分类分组权限
  const permissionGroups = React.useMemo(() => {
    const groups: Record<string, PermissionRow[]> = {};
    for (const p of permissions) {
      if (!groups[p.category]) groups[p.category] = [];
      groups[p.category].push(p);
    }
    return groups;
  }, [permissions]);

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    {
      title: t('admin.roleNameLabel'),
      dataIndex: 'name',
      render: (name: string, record: RoleRow) => (
        <Space>
          {name}
          {record.isSystem && <Tag color="gold">{t('admin.systemTag')}</Tag>}
        </Space>
      ),
    },
    {
      title: t('admin.description'),
      dataIndex: 'description',
      render: (v: string | null) => v || '-',
    },
    { title: t('admin.createdAt'), dataIndex: 'createdAt', width: 180 },
    {
      title: t('admin.operations'),
      width: 280,
      render: (_: unknown, record: RoleRow) => (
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
            icon={<SafetyOutlined />}
            onClick={() => handleSetPermissions(record)}
          >
            {t('admin.permissions')}
          </Button>
          {!record.isSystem && (
            <Popconfirm
              title={t('admin.confirmDeleteTitle')}
              description={t('admin.confirmDeleteRoleWithName', { name: record.name })}
              onConfirm={() => handleDelete(record)}
              okText={t('common.delete')}
              cancelText={t('common.cancel')}
              okButtonProps={{ danger: true }}
              disabled={record.isSystem}
            >
              <Button size="small" danger icon={<DeleteOutlined />}>
                {t('common.delete')}
              </Button>
            </Popconfirm>
          )}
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
            {t('admin.roleManagement')}
          </Title>
          <Space>
            <Button onClick={() => navigate('/')}>{t('auth.backToHome')}</Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                createRoleForm.resetFields();
                setModalOpen(true);
              }}
            >
              {t('admin.createRole')}
            </Button>
          </Space>
        </Space>

        <Table
          columns={columns}
          dataSource={roles}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 20 }}
        />
      </Card>

      {/* 新建角色弹窗 */}
      <Modal
        title={t('admin.createRole')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
      >
        <Form form={createRoleForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label={t('admin.roleNameLabel')}
            rules={[{ required: true, message: t('admin.enterRoleName') }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="description" label={t('admin.description')}>
            <Input.TextArea rows={2} />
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

      {/* 编辑角色弹窗 */}
      <Modal
        title={t('admin.editRole', { name: currentRole?.name ?? '' })}
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
      >
        <Form form={editRoleForm} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item label={t('admin.roleNameLabel')}>
            <Input disabled value={currentRole?.name} />
          </Form.Item>
          <Form.Item name="description" label={t('admin.description')}>
            <Input.TextArea rows={2} />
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

      {/* 设置权限弹窗 */}
      <Modal
        title={t('admin.setPermissionsWithName', { name: currentRole?.name ?? '' })}
        open={permModalOpen}
        onCancel={() => setPermModalOpen(false)}
        width={600}
        footer={null}
      >
        <Form form={permForm} layout="vertical" onFinish={handleSetPermissionsSubmit}>
          <Form.Item name="permissionIds" label={t('admin.permissionList')}>
            <Checkbox.Group style={{ width: '100%' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                {Object.entries(permissionGroups).map(([category, perms]) => (
                  <div key={category}>
                    <Typography.Text strong>{category}</Typography.Text>
                    <div style={{ marginTop: 8 }}>
                      {perms.map((p) => (
                        <Checkbox key={p.id} value={p.id} style={{ marginLeft: 0, marginRight: 16, marginBottom: 8 }}>
                          {p.name}（{p.code}）
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                ))}
              </Space>
            </Checkbox.Group>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setPermModalOpen(false)}>{t('common.cancel')}</Button>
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
