import { ipcMain } from 'electron';
import {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  setUserRoles,
  updateUser,
  updatePassword,
  countAdminUsers,
} from '../database/repositories/userRepo';
import { getDb } from '../database/db';
import { hashPassword } from '../auth/password';
import { getCurrentUserId } from '../auth/session';
import {
  hasPermission,
  PERMISSIONS,
  AuthenticationError,
  PermissionDeniedError,
} from '../auth/permissions';

function requireAuthAndPermission(permissionCode: string): number {
  const userId = getCurrentUserId();
  if (!userId) throw new AuthenticationError();
  if (!hasPermission(userId, permissionCode)) {
    throw new PermissionDeniedError(permissionCode);
  }
  return userId;
}

function registerUserHandlers(): void {
  ipcMain.handle('user:list', async () => {
    try {
      requireAuthAndPermission(PERMISSIONS.USER_MANAGE);
      return listUsers();
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取用户列表失败';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'user:create',
    async (
      _event,
      payload: {
        username: string;
        password: string;
        email?: string;
        displayName?: string;
        roleIds?: number[];
      }
    ) => {
      try {
        requireAuthAndPermission(PERMISSIONS.USER_MANAGE);
        const username = payload.username?.trim();
        if (!username || !payload.password) {
          throw new Error('用户名和密码不能为空');
        }
        if (username.length < 3 || username.length > 20) {
          throw new Error('用户名长度需为 3-20 个字符');
        }
        if (payload.password.length < 6 || payload.password.length > 32) {
          throw new Error('密码长度需为 6-32 个字符');
        }

        const user = createUser({
          username,
          passwordHash: hashPassword(payload.password),
          email: payload.email?.trim() || null,
          displayName: payload.displayName?.trim() || null,
        });
        if (payload.roleIds && payload.roleIds.length > 0) {
          setUserRoles(user.id, payload.roleIds);
        }
        return getUserById(user.id);
      } catch (error) {
        const message = error instanceof Error ? error.message : '创建用户失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'user:update',
    async (
      _event,
      payload: {
        id: number;
        email?: string;
        displayName?: string;
        status?: 'active' | 'disabled';
      }
    ) => {
      try {
        requireAuthAndPermission(PERMISSIONS.USER_MANAGE);
        updateUser(payload.id, {
          email: payload.email !== undefined ? payload.email.trim() || null : undefined,
          displayName:
            payload.displayName !== undefined ? payload.displayName.trim() || null : undefined,
          status: payload.status,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : '更新用户失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('user:delete', async (_event, id: number) => {
    try {
      const currentUserId = requireAuthAndPermission(PERMISSIONS.USER_MANAGE);
      if (id === currentUserId) {
        throw new Error('不能删除自己');
      }
      const target = getUserById(id);
      if (target) {
        const db = getDb();
        const isAdmin = db
          .prepare(
            `SELECT 1 FROM user_roles ur
             JOIN roles r ON r.id = ur.role_id
             WHERE ur.user_id = ? AND r.name = 'admin'
             LIMIT 1`
          )
          .get(id);
        if (isAdmin && countAdminUsers() <= 1) {
          throw new Error('不能删除最后一个管理员账户');
        }
      }
      deleteUser(id);
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除用户失败';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'user:setRoles',
    async (_event, payload: { userId: number; roleIds: number[] }) => {
      try {
        const currentUserId = requireAuthAndPermission(PERMISSIONS.USER_MANAGE);
        if (payload.userId === currentUserId) {
          const db = getDb();
          const willKeepAdmin = payload.roleIds.some((rid) => {
            const row = db
              .prepare('SELECT name FROM roles WHERE id = ?')
              .get(rid) as { name: string } | undefined;
            return row?.name === 'admin';
          });
          if (!willKeepAdmin && countAdminUsers() <= 1) {
            throw new Error('不能移除最后一个管理员的角色');
          }
        }
        setUserRoles(payload.userId, payload.roleIds);
      } catch (error) {
        const message = error instanceof Error ? error.message : '分配角色失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'user:resetPassword',
    async (_event, payload: { userId: number; newPassword: string }) => {
      try {
        requireAuthAndPermission(PERMISSIONS.USER_MANAGE);
        if (!payload.newPassword || payload.newPassword.length < 6) {
          throw new Error('新密码长度需至少 6 位');
        }
        updatePassword(payload.userId, hashPassword(payload.newPassword));
      } catch (error) {
        const message = error instanceof Error ? error.message : '重置密码失败';
        throw new Error(message);
      }
    }
  );
}

export { registerUserHandlers };
