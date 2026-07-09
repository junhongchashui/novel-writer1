import { ipcMain } from 'electron';
import { readFile } from 'fs/promises';
import { createHash } from 'crypto';
import { getCurrentUserId } from '../auth/session';
import { AuthenticationError } from '../auth/permissions';
import {
  getAllFingerprints,
  getFingerprintById,
  getActiveFingerprint,
  createFingerprint,
  updateFingerprint,
  deleteFingerprint,
  activateFingerprint,
  findByHash,
  type FingerprintCreateData,
} from '../database/repositories/fingerprintRepo';

function requireAuth(): number {
  const userId = getCurrentUserId();
  if (userId === null) {
    throw new AuthenticationError('未登录，请先登录');
  }
  return userId;
}

function registerFingerprintHandlers(): void {
  ipcMain.handle('fingerprint:list', async () => {
    try {
      const userId = requireAuth();
      return getAllFingerprints(userId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to list fingerprints';
      throw new Error(message);
    }
  });

  ipcMain.handle('fingerprint:get', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      return getFingerprintById(userId, id);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get fingerprint';
      throw new Error(message);
    }
  });

  ipcMain.handle('fingerprint:getActive', async () => {
    try {
      const userId = requireAuth();
      return getActiveFingerprint(userId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to get active fingerprint';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'fingerprint:create',
    async (_event, data: FingerprintCreateData) => {
      try {
        const userId = requireAuth();
        return createFingerprint(userId, data);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to create fingerprint';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'fingerprint:update',
    async (_event, id: number, data: Partial<FingerprintCreateData>) => {
      try {
        const userId = requireAuth();
        updateFingerprint(userId, id, data);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to update fingerprint';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('fingerprint:delete', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      deleteFingerprint(userId, id);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete fingerprint';
      throw new Error(message);
    }
  });

  ipcMain.handle('fingerprint:activate', async (_event, id: number) => {
    try {
      const userId = requireAuth();
      activateFingerprint(userId, id);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to activate fingerprint';
      throw new Error(message);
    }
  });

  ipcMain.handle('fingerprint:deactivate', async () => {
    try {
      const userId = requireAuth();
      activateFingerprint(userId, -1);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to deactivate fingerprint';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'fingerprint:readFile',
    async (_event, filePath: string) => {
      requireAuth();
      try {
        const buffer = await readFile(filePath);
        const content = buffer.toString('utf-8');
        const hash = createHash('sha256').update(buffer).digest('hex');
        return { content, hash };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to read file';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'fingerprint:checkHash',
    async (_event, hash: string) => {
      try {
        const userId = requireAuth();
        return findByHash(userId, hash) ?? null;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to check hash';
        throw new Error(message);
      }
    }
  );
}

export { registerFingerprintHandlers };
