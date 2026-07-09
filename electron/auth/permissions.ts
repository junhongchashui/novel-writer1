import { getDb } from '../database/db';

export const PERMISSIONS = {
  PROJECT_CREATE: 'project:create',
  PROJECT_READ: 'project:read',
  PROJECT_UPDATE: 'project:update',
  PROJECT_DELETE: 'project:delete',
  PROJECT_EXPORT: 'project:export',
  PROJECT_IMPORT: 'project:import',
  CHAPTER_READ: 'chapter:read',
  CHAPTER_WRITE: 'chapter:write',
  CHAPTER_DELETE: 'chapter:delete',
  OUTLINE_MANAGE: 'outline:manage',
  CHAT_USE: 'chat:use',
  USER_MANAGE: 'user:manage',
  ROLE_MANAGE: 'role:manage',
  SYSTEM_ADMIN: 'system:admin',
} as const;

export type PermissionCode = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export function hasPermission(userId: number, permissionCode: string): boolean {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT 1 FROM user_roles ur
       JOIN role_permissions rp ON rp.role_id = ur.role_id
       JOIN permissions p ON p.id = rp.permission_id
       WHERE ur.user_id = ? AND p.code = ?
       LIMIT 1`
    )
    .get(userId, permissionCode);
  return !!row;
}

export function getUserPermissions(userId: number): string[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT DISTINCT p.code FROM user_roles ur
       JOIN role_permissions rp ON rp.role_id = ur.role_id
       JOIN permissions p ON p.id = rp.permission_id
       WHERE ur.user_id = ?`
    )
    .all(userId) as Array<{ code: string }>;
  return rows.map((r) => r.code);
}

export function getUserRoles(userId: number): Array<{ id: number; name: string }> {
  const db = getDb();
  return db
    .prepare(
      `SELECT r.id, r.name FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ?`
    )
    .all(userId) as Array<{ id: number; name: string }>;
}

export class PermissionDeniedError extends Error {
  readonly permissionCode: string;

  constructor(permissionCode: string) {
    super(`权限不足，需要权限：${permissionCode}`);
    this.name = 'PermissionDeniedError';
    this.permissionCode = permissionCode;
  }
}

export class AuthenticationError extends Error {
  constructor(message = '未登录或会话已过期') {
    super(message);
    this.name = 'AuthenticationError';
  }
}
