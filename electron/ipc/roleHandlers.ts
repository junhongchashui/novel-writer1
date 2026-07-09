import { ipcMain } from 'electron';
import {
  createRole,
  deleteRole,
  getRoleById,
  getRolePermissionIds,
  listPermissionsGrouped,
  listRoles,
  setRolePermissions,
  updateRole,
} from '../database/repositories/roleRepo';
import { getCurrentUserId } from '../auth/session';
import {
  hasPermission,
  PERMISSIONS,
  AuthenticationError,
  PermissionDeniedError,
} from '../auth/permissions';

function requireAuthAndPermission(permissionCode: string): void {
  const userId = getCurrentUserId();
  if (!userId) throw new AuthenticationError();
  if (!hasPermission(userId, permissionCode)) {
    throw new PermissionDeniedError(permissionCode);
  }
}

function registerRoleHandlers(): void {
  ipcMain.handle('role:list', async () => {
    try {
      requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
      return listRoles();
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取角色列表失败';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'role:create',
    async (_event, payload: { name: string; description?: string }) => {
      try {
        requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
        const name = payload.name?.trim();
        if (!name) {
          throw new Error('角色名称不能为空');
        }
        return createRole(name, payload.description?.trim() || undefined);
      } catch (error) {
        const message = error instanceof Error ? error.message : '创建角色失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'role:update',
    async (_event, payload: { id: number; description?: string }) => {
      try {
        requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
        updateRole(payload.id, {
          description: payload.description !== undefined ? payload.description.trim() || null : undefined,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : '更新角色失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('role:delete', async (_event, id: number) => {
    try {
      requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
      deleteRole(id);
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除角色失败';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'role:setPermissions',
    async (_event, payload: { roleId: number; permissionIds: number[] }) => {
      try {
        requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
        const role = getRoleById(payload.roleId);
        if (!role) {
          throw new Error('角色不存在');
        }
        setRolePermissions(payload.roleId, payload.permissionIds);
      } catch (error) {
        const message = error instanceof Error ? error.message : '分配权限失败';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('role:getPermissions', async (_event, roleId: number) => {
    try {
      requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
      return getRolePermissionIds(roleId);
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取权限失败';
      throw new Error(message);
    }
  });

  ipcMain.handle('permission:list', async () => {
    try {
      requireAuthAndPermission(PERMISSIONS.ROLE_MANAGE);
      return listPermissionsGrouped();
    } catch (error) {
      const message = error instanceof Error ? error.message : '获取权限列表失败';
      throw new Error(message);
    }
  });
}

export { registerRoleHandlers };
