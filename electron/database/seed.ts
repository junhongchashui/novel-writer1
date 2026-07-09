import type Database from 'better-sqlite3';
import { hashPassword } from '../auth/password';

interface PermissionSeed {
  code: string;
  name: string;
  description: string;
  category: string;
}

const PERMISSIONS_SEED: PermissionSeed[] = [
  { code: 'project:create', name: '创建项目', description: '创建新的写作项目', category: 'project' },
  { code: 'project:read', name: '查看项目', description: '查看项目列表和内容', category: 'project' },
  { code: 'project:update', name: '修改项目', description: '修改项目名称等信息', category: 'project' },
  { code: 'project:delete', name: '删除项目', description: '删除整个项目', category: 'project' },
  { code: 'project:export', name: '导出项目', description: '导出项目为 ZIP', category: 'project' },
  { code: 'project:import', name: '导入项目', description: '从 ZIP 导入项目', category: 'project' },
  { code: 'chapter:read', name: '读取章节', description: '读取章节内容', category: 'chapter' },
  { code: 'chapter:write', name: '写入章节', description: '创建和修改章节内容', category: 'chapter' },
  { code: 'chapter:delete', name: '删除章节', description: '删除章节', category: 'chapter' },
  { code: 'outline:manage', name: '管理目录', description: '管理卷和章节结构', category: 'chapter' },
  { code: 'chat:use', name: '使用 AI 助手', description: '使用 AI 聊天功能', category: 'system' },
  { code: 'user:manage', name: '用户管理', description: '管理用户账户', category: 'user' },
  { code: 'role:manage', name: '角色管理', description: '管理角色和权限分配', category: 'role' },
  { code: 'system:admin', name: '系统管理', description: '系统级管理权限', category: 'system' },
];

const AUTHOR_PERMISSIONS = [
  'project:create',
  'project:read',
  'project:update',
  'project:delete',
  'project:export',
  'project:import',
  'chapter:read',
  'chapter:write',
  'chapter:delete',
  'outline:manage',
  'chat:use',
];

const READER_PERMISSIONS = [
  'project:read',
  'chapter:read',
];

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

export function seedDefaultData(db: Database.Database): void {
  const hasAnyUser = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  if (hasAnyUser.cnt > 0) {
    return;
  }

  const insertPermission = db.prepare(
    'INSERT OR IGNORE INTO permissions (code, name, description, category) VALUES (?, ?, ?, ?)'
  );
  for (const p of PERMISSIONS_SEED) {
    insertPermission.run(p.code, p.name, p.description, p.category);
  }

  const insertRole = db.prepare(
    'INSERT OR IGNORE INTO roles (name, description, is_system) VALUES (?, ?, 1)'
  );
  insertRole.run('admin', '系统管理员，拥有全部权限');
  insertRole.run('author', '作者，可创建项目和撰写章节');
  insertRole.run('reader', '读者，只读权限');

  const getRoleIdByName = db.prepare('SELECT id FROM roles WHERE name = ?');
  const adminRoleId = (getRoleIdByName.get('admin') as { id: number }).id;
  const authorRoleId = (getRoleIdByName.get('author') as { id: number }).id;
  const readerRoleId = (getRoleIdByName.get('reader') as { id: number }).id;

  const getPermissionIdByCode = db.prepare('SELECT id FROM permissions WHERE code = ?');
  const getAllPermissionIds = db.prepare('SELECT id FROM permissions');

  const insertRolePermission = db.prepare(
    'INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)'
  );

  const allPermissionIds = getAllPermissionIds.all() as Array<{ id: number }>;
  for (const { id } of allPermissionIds) {
    insertRolePermission.run(adminRoleId, id);
  }

  for (const code of AUTHOR_PERMISSIONS) {
    const row = getPermissionIdByCode.get(code) as { id: number } | undefined;
    if (row) {
      insertRolePermission.run(authorRoleId, row.id);
    }
  }

  for (const code of READER_PERMISSIONS) {
    const row = getPermissionIdByCode.get(code) as { id: number } | undefined;
    if (row) {
      insertRolePermission.run(readerRoleId, row.id);
    }
  }

  const passwordHash = hashPassword(ADMIN_PASSWORD);
  const insertUser = db.prepare(
    `INSERT OR IGNORE INTO users (username, password_hash, display_name, status)
     VALUES (?, ?, ?, 'active')`
  );
  insertUser.run(ADMIN_USERNAME, passwordHash, '默认管理员');

  const adminUser = db.prepare('SELECT id FROM users WHERE username = ?').get(ADMIN_USERNAME) as { id: number };

  const insertUserRole = db.prepare(
    'INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)'
  );
  insertUserRole.run(adminUser.id, adminRoleId);
}

export function getDefaultAdminCredentials(): { username: string; password: string } {
  return { username: ADMIN_USERNAME, password: ADMIN_PASSWORD };
}
