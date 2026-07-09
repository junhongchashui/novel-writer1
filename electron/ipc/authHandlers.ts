import { ipcMain } from 'electron';
import {
  createUser,
  getUserById,
  getUserByUsername,
  updateUser,
  updatePassword,
  countUsers,
} from '../database/repositories/userRepo';
import { getRoleByName } from '../database/repositories/roleRepo';
import { getDb } from '../database/db';
import { hashPassword, verifyPassword } from '../auth/password';
import { signToken } from '../auth/jwt';
import {
  setSession,
  clearSession,
  getCurrentUserId,
} from '../auth/session';
import { verifyToken } from '../auth/jwt';
import {
  getUserPermissions,
  getUserRoles,
  hasPermission,
  PERMISSIONS,
  AuthenticationError,
  PermissionDeniedError,
} from '../auth/permissions';

export interface AuthUserDto {
  id: number;
  username: string;
  email: string | null;
  displayName: string | null;
  status: 'active' | 'disabled';
  roles: Array<{ id: number; name: string }>;
  permissions: string[];
}

export interface LoginResult {
  token: string;
  user: AuthUserDto;
}

function toAuthUserDto(user: {
  id: number;
  username: string;
  email: string | null;
  display_name: string | null;
  status: 'active' | 'disabled';
}): AuthUserDto {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.display_name,
    status: user.status,
    roles: getUserRoles(user.id),
    permissions: getUserPermissions(user.id),
  };
}

function registerAuthHandlers(): void {
  ipcMain.handle(
    'auth:register',
    async (
      _event,
      payload: { username: string; password: string; email?: string; displayName?: string }
    ) => {
      try {
        const username = payload.username?.trim();
        const password = payload.password;
        if (!username || !password) {
          throw new Error('用户名和密码不能为空');
        }
        if (username.length < 3 || username.length > 20) {
          throw new Error('用户名长度需为 3-20 个字符');
        }
        if (password.length < 6 || password.length > 32) {
          throw new Error('密码长度需为 6-32 个字符');
        }

        const existing = getUserByUsername(username);
        if (existing) {
          throw new Error('用户名已存在');
        }

        const isFirstUser = countUsers() === 0;
        const passwordHash = hashPassword(password);
        const user = createUser({
          username,
          passwordHash,
          email: payload.email?.trim() || null,
          displayName: payload.displayName?.trim() || null,
        });

        const targetRoleName = isFirstUser ? 'admin' : 'author';
        const role = getRoleByName(targetRoleName);
        if (role) {
          const db = getDb();
          db.prepare('INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)').run(
            user.id,
            role.id
          );
        }

        const token = signToken({ userId: user.id, username: user.username });
        setSession(user.id, token);
        return { token, user: toAuthUserDto(user) } satisfies LoginResult;
      } catch (error) {
        const message = error instanceof Error ? error.message : '注册失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'auth:login',
    async (_event, payload: { username: string; password: string }) => {
      try {
        const username = payload.username?.trim();
        if (!username || !payload.password) {
          throw new Error('用户名和密码不能为空');
        }

        const user = getUserByUsername(username);
        if (!user) {
          throw new Error('用户名或密码错误');
        }
        if (user.status === 'disabled') {
          throw new Error('账户已被禁用，请联系管理员');
        }
        if (!verifyPassword(payload.password, user.password_hash)) {
          throw new Error('用户名或密码错误');
        }

        const token = signToken({ userId: user.id, username: user.username });
        setSession(user.id, token);
        return { token, user: toAuthUserDto(user) } satisfies LoginResult;
      } catch (error) {
        const message = error instanceof Error ? error.message : '登录失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('auth:logout', async () => {
    clearSession();
  });

  ipcMain.handle('auth:me', async (_event, token?: string) => {
    let userId = getCurrentUserId();

    if (!userId && token) {
      const payload = verifyToken(token);
      if (payload && payload.userId) {
        const user = getUserById(payload.userId);
        if (user && user.status === 'active') {
          setSession(user.id, token);
          userId = user.id;
        }
      }
    }

    if (!userId) return null;
    const user = getUserById(userId);
    if (!user) {
      clearSession();
      return null;
    }
    return toAuthUserDto(user);
  });

  ipcMain.handle(
    'auth:changePassword',
    async (
      _event,
      payload: { oldPassword: string; newPassword: string }
    ) => {
      try {
        const userId = getCurrentUserId();
        if (!userId) throw new AuthenticationError();
        if (!payload.oldPassword || !payload.newPassword) {
          throw new Error('原密码和新密码不能为空');
        }
        if (payload.newPassword.length < 6 || payload.newPassword.length > 32) {
          throw new Error('新密码长度需为 6-32 个字符');
        }

        const user = getUserById(userId);
        if (!user) throw new AuthenticationError('用户不存在');
        if (!verifyPassword(payload.oldPassword, user.password_hash)) {
          throw new Error('原密码错误');
        }
        updatePassword(userId, hashPassword(payload.newPassword));
      } catch (error) {
        const message = error instanceof Error ? error.message : '修改密码失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'auth:updateProfile',
    async (
      _event,
      payload: { email?: string; displayName?: string }
    ) => {
      try {
        const userId = getCurrentUserId();
        if (!userId) throw new AuthenticationError();
        updateUser(userId, {
          email: payload.email !== undefined ? payload.email.trim() || null : undefined,
          displayName:
            payload.displayName !== undefined ? payload.displayName.trim() || null : undefined,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : '更新资料失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'auth:resetPassword',
    async (
      _event,
      payload: { userId: number; newPassword: string }
    ) => {
      try {
        const currentUserId = getCurrentUserId();
        if (!currentUserId) throw new AuthenticationError();
        if (!hasPermission(currentUserId, PERMISSIONS.USER_MANAGE)) {
          throw new PermissionDeniedError(PERMISSIONS.USER_MANAGE);
        }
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

  ipcMain.handle('auth:hasAnyUser', async () => {
    return countUsers() > 0;
  });
}

export { registerAuthHandlers };
