import { ipcMain } from 'electron';
import {
  listByProject,
  replaceAll,
  clearByProject,
} from '../database/repositories/chatRepo';
import {
  listByProject as listConversations,
  create as createConversation,
  rename as renameConversation,
  deleteConversation,
  getMessages,
  replaceMessages,
} from '../database/repositories/conversationRepo';
import { getCurrentUserId } from '../auth/session';
import {
  hasPermission,
  PERMISSIONS,
  AuthenticationError,
  PermissionDeniedError,
} from '../auth/permissions';
import { getProjectOwnerId } from '../database/repositories/projectRepo';

function requireAuth(): number {
  const userId = getCurrentUserId();
  if (!userId) throw new AuthenticationError();
  return userId;
}

function requirePerm(userId: number, code: string): void {
  if (!hasPermission(userId, code)) {
    throw new PermissionDeniedError(code);
  }
}

function assertProjectOwned(projectId: number, userId: number): void {
  const ownerId = getProjectOwnerId(projectId);
  if (ownerId !== userId) {
    throw new Error('项目不存在或无权访问');
  }
}

function registerChatHandlers(): void {
  ipcMain.handle(
    'chat:listByProject',
    async (_event, projectId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        assertProjectOwned(projectId, userId);
        return listByProject(projectId);
      } catch (err) {
        console.error('chat:listByProject failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'chat:replaceAll',
    async (
      _event,
      projectId: number,
      messages: Array<{ role: string; content: string }>
    ) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        assertProjectOwned(projectId, userId);
        replaceAll(projectId, messages);
      } catch (err) {
        console.error('chat:replaceAll failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'chat:clearByProject',
    async (_event, projectId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        assertProjectOwned(projectId, userId);
        clearByProject(projectId);
      } catch (err) {
        console.error('chat:clearByProject failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'conversation:list',
    async (_event, projectId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        assertProjectOwned(projectId, userId);
        return listConversations(projectId);
      } catch (err) {
        console.error('conversation:list failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'conversation:create',
    async (_event, projectId: number, title: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        assertProjectOwned(projectId, userId);
        return createConversation(projectId, title);
      } catch (err) {
        console.error('conversation:create failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'conversation:rename',
    async (_event, conversationId: number, title: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        renameConversation(conversationId, title);
      } catch (err) {
        console.error('conversation:rename failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'conversation:delete',
    async (_event, conversationId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        deleteConversation(conversationId);
      } catch (err) {
        console.error('conversation:delete failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'conversation:getMessages',
    async (_event, conversationId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        return getMessages(conversationId);
      } catch (err) {
        console.error('conversation:getMessages failed:', err);
        throw err;
      }
    }
  );

  ipcMain.handle(
    'conversation:replaceMessages',
    async (
      _event,
      conversationId: number,
      messages: Array<{ role: string; content: string }>
    ) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAT_USE);
        replaceMessages(conversationId, messages);
      } catch (err) {
        console.error('conversation:replaceMessages failed:', err);
        throw err;
      }
    }
  );
}

export { registerChatHandlers };
