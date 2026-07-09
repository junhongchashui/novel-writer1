import { ipcMain } from 'electron';
import {
  getChaptersByProject,
  createChapter,
  updateChapter,
  deleteChapter,
  reorderChapters,
  mergeChapters,
  searchChapters,
  getChapterById,
  ChapterUpdateData,
  ReorderItem,
} from '../database/repositories/chapterRepo';
import {
  getSetting,
  setSetting,
  deleteSetting,
  getAllSettings,
} from '../database/repositories/settingsRepo';
import {
  updateProjectTimestamp,
  updateProjectWordCount,
} from '../database/repositories/projectRepo';
import { getDb } from '../database/db';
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

function getProjectIdForVolume(volumeId: number): number | null {
  const db = getDb();
  const row = db
    .prepare('SELECT project_id FROM volumes WHERE id = ?')
    .get(volumeId) as { project_id: number } | undefined;
  return row?.project_id ?? null;
}

function getProjectIdForChapter(chapterId: number): number | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT v.project_id
       FROM chapters c
       JOIN volumes v ON c.volume_id = v.id
       WHERE c.id = ?`
    )
    .get(chapterId) as { project_id: number } | undefined;
  return row?.project_id ?? null;
}

function registerFileHandlers(): void {
  ipcMain.handle(
    'chapter:listByProject',
    async (_event, projectId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAPTER_READ);
        assertProjectOwned(projectId, userId);
        return getChaptersByProject(projectId);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to list chapters';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'chapter:create',
    async (_event, volumeId: number, title: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAPTER_WRITE);
        const projectId = getProjectIdForVolume(volumeId);
        if (projectId === null) throw new Error('Volume not found');
        assertProjectOwned(projectId, userId);

        if (!title || !title.trim()) {
          throw new Error('Chapter title is required');
        }

        const chapter = createChapter(volumeId, title.trim());
        updateProjectTimestamp(projectId);
        return chapter;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to create chapter';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'chapter:update',
    async (_event, id: number, data: ChapterUpdateData) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAPTER_WRITE);
        const projectId = getProjectIdForChapter(id);
        if (projectId === null) throw new Error('Chapter not found');
        assertProjectOwned(projectId, userId);

        updateChapter(id, data);
        updateProjectWordCount(projectId);
        updateProjectTimestamp(projectId);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to update chapter';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('chapter:delete', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.CHAPTER_DELETE);
      const projectId = getProjectIdForChapter(id);
      if (projectId === null) throw new Error('Chapter not found');
      assertProjectOwned(projectId, userId);

      deleteChapter(id);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to delete chapter';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'chapter:reorder',
    async (_event, items: ReorderItem[]) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.OUTLINE_MANAGE);
        if (items.length === 0) return;
        const projectId = getProjectIdForChapter(items[0].id);
        if (projectId === null) throw new Error('Chapter not found');
        assertProjectOwned(projectId, userId);

        reorderChapters(items);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to reorder chapters';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'chapter:merge',
    async (_event, ids: number[], title: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAPTER_WRITE);
        if (!ids || ids.length < 2) {
          throw new Error('At least two chapters are required to merge');
        }
        if (!title || !title.trim()) {
          throw new Error('Merged chapter title is required');
        }

        for (const id of ids) {
          const projectId = getProjectIdForChapter(id);
          if (projectId === null) throw new Error('Chapter not found');
          assertProjectOwned(projectId, userId);
        }

        const merged = mergeChapters(ids, title.trim());
        if (!merged) {
          throw new Error('Merge failed - no chapters found');
        }
        return merged;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to merge chapters';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'chapter:search',
    async (_event, projectId: number, query: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.CHAPTER_READ);
        assertProjectOwned(projectId, userId);

        if (!query || !query.trim()) {
          return [];
        }
        return searchChapters(projectId, query.trim());
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to search chapters';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('settings:get', async (_event, key: string) => {
    try {
      const userId = requireAuth();
      return getSetting(userId, key);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get setting';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'settings:set',
    async (_event, key: string, value: string) => {
      try {
        const userId = requireAuth();
        setSetting(userId, key, value);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to set setting';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('settings:delete', async (_event, key: string) => {
    try {
      const userId = requireAuth();
      deleteSetting(userId, key);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete setting';
      throw new Error(message);
    }
  });

  ipcMain.handle('settings:getAll', async () => {
    try {
      const userId = requireAuth();
      return getAllSettings(userId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get settings';
      throw new Error(message);
    }
  });
}

export { registerFileHandlers };
