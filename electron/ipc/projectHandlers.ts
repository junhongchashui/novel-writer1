import { ipcMain, dialog } from 'electron';
import { readFileSync, writeFileSync } from 'fs';
import JSZip from 'jszip';
import {
  getAllProjects,
  createProject,
  deleteProject,
  renameProject,
  getProject,
  getProjectOwnerId,
  updateProjectWordCount,
} from '../database/repositories/projectRepo';
import { getDb } from '../database/db';
import {
  ChapterWithVolume,
  ChapterUpdateData,
  ReorderItem,
  getChaptersByProject,
} from '../database/repositories/chapterRepo';
import { getCurrentUserId } from '../auth/session';
import {
  hasPermission,
  PERMISSIONS,
  AuthenticationError,
  PermissionDeniedError,
} from '../auth/permissions';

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

function registerProjectHandlers(): void {
  ipcMain.handle('project:list', async () => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.PROJECT_READ);
      return getAllProjects(userId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to list projects';
      throw new Error(message);
    }
  });

  ipcMain.handle('project:create', async (_event, name: string) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.PROJECT_CREATE);
      if (!name || !name.trim()) {
        throw new Error('Project name is required');
      }

      const project = createProject(name.trim(), userId);

      const db = getDb();
      db.prepare(
        'INSERT INTO volumes (project_id, title, sort_order) VALUES (?, ?, ?)'
      ).run(project.id, '默认卷', 0);

      return project;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to create project';
      throw new Error(message);
    }
  });

  ipcMain.handle('project:delete', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.PROJECT_DELETE);
      assertProjectOwned(id, userId);
      deleteProject(id);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete project';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'project:rename',
    async (_event, id: number, name: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.PROJECT_UPDATE);
        assertProjectOwned(id, userId);
        if (!name || !name.trim()) {
          throw new Error('Project name is required');
        }
        renameProject(id, name.trim());
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to rename project';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('project:get', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.PROJECT_READ);
      assertProjectOwned(id, userId);

      const project = getProject(id);
      if (!project) {
        throw new Error('Project not found');
      }
      return project;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get project';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'volume:listByProject',
    async (_event, projectId: number) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.PROJECT_READ);
        assertProjectOwned(projectId, userId);

        const db = getDb();
        return db
          .prepare(
            `SELECT v.*, COUNT(c.id) AS chapter_count
             FROM volumes v
             LEFT JOIN chapters c ON c.volume_id = v.id
             WHERE v.project_id = ?
             GROUP BY v.id
             ORDER BY v.sort_order`
          )
          .all(projectId);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to list volumes';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'volume:create',
    async (_event, projectId: number, title: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.OUTLINE_MANAGE);
        assertProjectOwned(projectId, userId);

        if (!title || !title.trim()) {
          throw new Error('Volume title is required');
        }

        const db = getDb();
        const maxOrder = db
          .prepare(
            'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM volumes WHERE project_id = ?'
          )
          .get(projectId) as { next_order: number };

        const result = db
          .prepare(
            'INSERT INTO volumes (project_id, title, sort_order) VALUES (?, ?, ?)'
          )
          .run(projectId, title.trim(), maxOrder.next_order);

        return db
          .prepare('SELECT * FROM volumes WHERE id = ?')
          .get(result.lastInsertRowid);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to create volume';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'volume:rename',
    async (_event, id: number, title: string) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.OUTLINE_MANAGE);
        const projectId = getProjectIdForVolume(id);
        if (projectId === null) throw new Error('Volume not found');
        assertProjectOwned(projectId, userId);

        if (!title || !title.trim()) {
          throw new Error('Volume title is required');
        }
        const db = getDb();
        db.prepare('UPDATE volumes SET title = ? WHERE id = ?').run(
          title.trim(),
          id
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to rename volume';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('volume:delete', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.OUTLINE_MANAGE);
      const projectId = getProjectIdForVolume(id);
      if (projectId === null) throw new Error('Volume not found');
      assertProjectOwned(projectId, userId);

      const db = getDb();
      db.prepare('DELETE FROM volumes WHERE id = ?').run(id);
      updateProjectWordCount(projectId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete volume';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'volume:reorder',
    async (_event, items: ReorderItem[]) => {
      try {
        const userId = requireAuth();
        requirePerm(userId, PERMISSIONS.OUTLINE_MANAGE);

        if (items.length === 0) return;
        const db = getDb();
        const firstVolumeId = items[0].id;
        const projectId = getProjectIdForVolume(firstVolumeId);
        if (projectId === null) throw new Error('Volume not found');
        assertProjectOwned(projectId, userId);

        const stmt = db.prepare(
          'UPDATE volumes SET sort_order = ? WHERE id = ?'
        );
        const reorder = db.transaction((items: ReorderItem[]) => {
          for (const item of items) {
            stmt.run(item.sort_order, item.id);
          }
        });
        reorder(items);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to reorder volumes';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('project:export', async (_event, projectId: number) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.PROJECT_EXPORT);
      assertProjectOwned(projectId, userId);

      const project = getProject(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      const db = getDb();
      const volumes = db
        .prepare('SELECT * FROM volumes WHERE project_id = ? ORDER BY sort_order')
        .all(projectId) as Array<{ id: number; project_id: number; title: string; sort_order: number }>;
      const chapters = getChaptersByProject(projectId);

      const safeName = (s: string): string => s.replace(/[\\/:*?"<>|]/g, '_');
      const stripHtml = (html: string): string => html.replace(/<[^>]*>/g, '');

      const result = await dialog.showSaveDialog({
        defaultPath: `${safeName(project.name)}.zip`,
        filters: [{ name: 'ZIP 文件', extensions: ['zip'] }],
      });

      if (result.canceled || !result.filePath) {
        return null;
      }

      const zip = new JSZip();
      const manifest: {
        name: string;
        version: string;
        exportedAt: string;
        totalVolumes: number;
        totalChapters: number;
        totalWords: number;
        entries: Array<{
          volumeTitle: string;
          volumeOrder: number;
          chapterTitle: string;
          chapterOrder: number;
          filename: string;
        }>;
      } = {
        name: project.name,
        version: '1.0',
        exportedAt: new Date().toISOString(),
        totalVolumes: volumes.length,
        totalChapters: chapters.length,
        totalWords: project.total_words,
        entries: [],
      };

      for (const volume of volumes) {
        const volumeFolder = `volumes/${safeName(volume.title)}`;
        const volumeChapters = chapters
          .filter((ch) => ch.volume_id === volume.id)
          .sort((a, b) => a.sort_order - b.sort_order);

        for (const chapter of volumeChapters) {
          const filename = `${safeName(chapter.title)}.txt`;
          const filePath = `${volumeFolder}/${filename}`;
          const plainText = stripHtml(chapter.content ?? '');
          zip.file(filePath, plainText);
          manifest.entries.push({
            volumeTitle: volume.title,
            volumeOrder: volume.sort_order,
            chapterTitle: chapter.title,
            chapterOrder: chapter.sort_order,
            filename: filePath,
          });
        }

        if (volumeChapters.length === 0) {
          zip.folder(volumeFolder);
        }
      }

      zip.file('manifest.json', JSON.stringify(manifest, null, 2));
      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
      writeFileSync(result.filePath, zipBuffer);

      return result.filePath;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to export project';
      throw new Error(message);
    }
  });

  ipcMain.handle('project:import', async (_event, zipPath: string) => {
    try {
      const userId = requireAuth();
      requirePerm(userId, PERMISSIONS.PROJECT_IMPORT);

      const buffer = readFileSync(zipPath);
      const zip = await JSZip.loadAsync(buffer);

      const manifestFile = zip.file('manifest.json');
      if (!manifestFile) {
        throw new Error('无效的导入文件：缺少 manifest.json');
      }

      let manifest: {
        name: string;
        entries: Array<{
          volumeTitle: string;
          volumeOrder: number;
          chapterTitle: string;
          chapterOrder: number;
          filename: string;
        }>;
      };
      try {
        const manifestText = await manifestFile.async('text');
        manifest = JSON.parse(manifestText);
      } catch {
        throw new Error('无效的导入文件：manifest.json 格式错误');
      }

      if (!manifest.name || !Array.isArray(manifest.entries)) {
        throw new Error('无效的导入文件：内容不完整');
      }

      const project = createProject(manifest.name, userId);

      const volumeOrderSet = new Set<number>();
      const sortedEntries = [...manifest.entries].sort(
        (a, b) => a.volumeOrder - b.volumeOrder
      );

      for (const entry of sortedEntries) {
        if (volumeOrderSet.has(entry.volumeOrder)) {
          continue;
        }
        volumeOrderSet.add(entry.volumeOrder);

        const db = getDb();
        const maxOrder = db
          .prepare(
            'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM volumes WHERE project_id = ?'
          )
          .get(project.id) as { next_order: number };

        const volResult = db
          .prepare(
            'INSERT INTO volumes (project_id, title, sort_order) VALUES (?, ?, ?)'
          )
          .run(project.id, entry.volumeTitle, maxOrder.next_order);

        const volumeId = volResult.lastInsertRowid as number;

        const volumeChapters = manifest.entries
          .filter((e) => e.volumeOrder === entry.volumeOrder)
          .sort((a, b) => a.chapterOrder - b.chapterOrder);

        for (const chEntry of volumeChapters) {
          const file = zip.file(chEntry.filename);
          let content = '';
          if (file) {
            content = await file.async('text');
          }

          if (chEntry.filename.includes('..')) {
            continue;
          }

          db.prepare(
            'INSERT INTO chapters (volume_id, title, content, sort_order) VALUES (?, ?, ?, ?)'
          ).run(volumeId, chEntry.chapterTitle, content, chEntry.chapterOrder);
        }
      }

      updateProjectWordCount(project.id);

      return getProject(project.id);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to import project';
      throw new Error(message);
    }
  });
}

export { registerProjectHandlers };
