import { getDb } from '../db';

export interface Role {
  id: number;
  name: string;
  description: string | null;
  is_system: number;
  created_at: string;
}

export interface RoleWithStats extends Role {
  userCount: number;
  permissionCount: number;
}

export interface Permission {
  id: number;
  code: string;
  name: string;
  description: string | null;
  category: string;
}

export interface PermissionGroup {
  category: string;
  permissions: Permission[];
}

export function createRole(name: string, description?: string): Role {
  const db = getDb();
  const result = db
    .prepare('INSERT INTO roles (name, description, is_system) VALUES (?, ?, 0)')
    .run(name, description ?? null);
  return getRoleById(result.lastInsertRowid as number)!;
}

export function getRoleById(id: number): Role | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM roles WHERE id = ?').get(id) as Role | undefined;
}

export function getRoleByName(name: string): Role | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM roles WHERE name = ?').get(name) as Role | undefined;
}

export function listRoles(): RoleWithStats[] {
  const db = getDb();
  const roles = db
    .prepare('SELECT * FROM roles ORDER BY is_system DESC, id ASC')
    .all() as Role[];
  return roles.map((r) => {
    const userCountRow = db
      .prepare('SELECT COUNT(*) AS cnt FROM user_roles WHERE role_id = ?')
      .get(r.id) as { cnt: number };
    const permCountRow = db
      .prepare('SELECT COUNT(*) AS cnt FROM role_permissions WHERE role_id = ?')
      .get(r.id) as { cnt: number };
    return {
      ...r,
      userCount: userCountRow.cnt,
      permissionCount: permCountRow.cnt,
    };
  });
}

export function updateRole(id: number, fields: { description?: string | null }): void {
  const db = getDb();
  const sets: string[] = [];
  const params: Array<string | number | null> = [];
  if (fields.description !== undefined) {
    sets.push('description = ?');
    params.push(fields.description);
  }
  if (sets.length === 0) return;
  params.push(id);
  db.prepare(`UPDATE roles SET ${sets.join(', ')} WHERE id = ?`).run(...params);
}

export function deleteRole(id: number): void {
  const db = getDb();
  const role = getRoleById(id);
  if (role && role.is_system === 1) {
    throw new Error('系统内置角色不可删除');
  }
  db.prepare('DELETE FROM roles WHERE id = ?').run(id);
}

export function getRolePermissions(roleId: number): Permission[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT p.* FROM role_permissions rp
       JOIN permissions p ON p.id = rp.permission_id
       WHERE rp.role_id = ?
       ORDER BY p.category, p.code`
    )
    .all(roleId) as Permission[];
}

export function getRolePermissionIds(roleId: number): number[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT permission_id FROM role_permissions WHERE role_id = ?')
    .all(roleId) as Array<{ permission_id: number }>;
  return rows.map((r) => r.permission_id);
}

export function setRolePermissions(roleId: number, permissionIds: number[]): void {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM role_permissions WHERE role_id = ?').run(roleId);
    const stmt = db.prepare(
      'INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)'
    );
    for (const pid of permissionIds) {
      stmt.run(roleId, pid);
    }
  });
  tx();
}

export function listPermissions(): Permission[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM permissions ORDER BY category, code')
    .all() as Permission[];
}

export function listPermissionsGrouped(): PermissionGroup[] {
  const all = listPermissions();
  const groups = new Map<string, Permission[]>();
  for (const p of all) {
    if (!groups.has(p.category)) {
      groups.set(p.category, []);
    }
    groups.get(p.category)!.push(p);
  }
  return Array.from(groups.entries()).map(([category, permissions]) => ({
    category,
    permissions,
  }));
}

export function listAllPermissionIds(): number[] {
  const db = getDb();
  const rows = db.prepare('SELECT id FROM permissions').all() as Array<{ id: number }>;
  return rows.map((r) => r.id);
}
