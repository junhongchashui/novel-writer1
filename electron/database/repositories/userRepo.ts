import { getDb } from '../db';
import { getUserPermissions, getUserRoles } from '../../auth/permissions';

export interface User {
  id: number;
  username: string;
  password_hash: string;
  email: string | null;
  display_name: string | null;
  status: 'active' | 'disabled';
  created_at: string;
  updated_at: string;
}

export interface UserWithRoles extends Omit<User, 'password_hash'> {
  roles: Array<{ id: number; name: string }>;
  permissions: string[];
}

export interface CreateUserInput {
  username: string;
  passwordHash: string;
  email?: string | null;
  displayName?: string | null;
}

function stripPassword(user: User): Omit<User, 'password_hash'> {
  const { password_hash, ...rest } = user;
  return rest;
}

export function createUser(input: CreateUserInput): User {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO users (username, password_hash, email, display_name, status)
       VALUES (?, ?, ?, ?, 'active')`
    )
    .run(input.username, input.passwordHash, input.email ?? null, input.displayName ?? null);
  return getUserById(result.lastInsertRowid as number)!;
}

export function getUserById(id: number): User | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
}

export function getUserByUsername(username: string): User | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as User | undefined;
}

export function listUsers(): UserWithRoles[] {
  const db = getDb();
  const users = db
    .prepare('SELECT * FROM users ORDER BY created_at ASC')
    .all() as User[];
  return users.map((u) => ({
    ...stripPassword(u),
    roles: getUserRoles(u.id),
    permissions: getUserPermissions(u.id),
  }));
}

export function updateUser(
  id: number,
  fields: { email?: string | null; displayName?: string | null; status?: 'active' | 'disabled' }
): void {
  const db = getDb();
  const sets: string[] = [];
  const params: Array<string | number | null> = [];
  if (fields.email !== undefined) {
    sets.push('email = ?');
    params.push(fields.email);
  }
  if (fields.displayName !== undefined) {
    sets.push('display_name = ?');
    params.push(fields.displayName);
  }
  if (fields.status !== undefined) {
    sets.push('status = ?');
    params.push(fields.status);
  }
  if (sets.length === 0) return;
  sets.push("updated_at = datetime('now', 'localtime')");
  params.push(id);
  db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...params);
}

export function updatePassword(id: number, newPasswordHash: string): void {
  const db = getDb();
  db.prepare(
    "UPDATE users SET password_hash = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
  ).run(newPasswordHash, id);
}

export function deleteUser(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
}

export function setUserRoles(userId: number, roleIds: number[]): void {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM user_roles WHERE user_id = ?').run(userId);
    const stmt = db.prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)');
    for (const roleId of roleIds) {
      stmt.run(userId, roleId);
    }
  });
  tx();
}

export function countUsers(): number {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  return row.cnt;
}

export function countAdminUsers(): number {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(DISTINCT ur.user_id) AS cnt
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE r.name = 'admin'`
    )
    .get() as { cnt: number };
  return row.cnt;
}
