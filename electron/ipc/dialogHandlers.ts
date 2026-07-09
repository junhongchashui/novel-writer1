import { dialog, ipcMain } from 'electron';
import { getCurrentUserId } from '../auth/session';
import { AuthenticationError } from '../auth/permissions';

interface OpenFileOptions {
  filters?: { name: string; extensions: string[] }[];
}

interface SaveFileOptions {
  defaultPath?: string;
  filters?: { name: string; extensions: string[] }[];
}

function requireAuth(): number {
  const userId = getCurrentUserId();
  if (userId === null) {
    throw new AuthenticationError('未登录，请先登录');
  }
  return userId;
}

function registerDialogHandlers(): void {
  ipcMain.handle(
    'dialog:openFile',
    async (_event, options?: OpenFileOptions) => {
      try {
        requireAuth();
        const result = await dialog.showOpenDialog({
          properties: ['openFile'],
          filters: options?.filters,
        });

        if (result.canceled || result.filePaths.length === 0) {
          return null;
        }

        return result.filePaths[0];
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to open file';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle(
    'dialog:saveFile',
    async (_event, options?: SaveFileOptions) => {
      try {
        requireAuth();
        const result = await dialog.showSaveDialog({
          defaultPath: options?.defaultPath,
          filters: options?.filters,
        });

        if (result.canceled || !result.filePath) {
          return null;
        }

        return result.filePath;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to save file';
        throw new Error(message);
      }
    }
  );

  ipcMain.handle('dialog:openDirectory', async () => {
    try {
      requireAuth();
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
      });

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      return result.filePaths[0];
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to open directory';
      throw new Error(message);
    }
  });

  ipcMain.handle(
    'dialog:confirm',
    async (_event, message: string, title?: string) => {
      try {
        requireAuth();
        const result = await dialog.showMessageBox({
          type: 'question',
          buttons: ['取消', '确认'],
          defaultId: 1,
          title: title || '确认',
          message,
        });

        return result.response === 1;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to show confirm dialog';
        throw new Error(message);
      }
    }
  );
}

export { registerDialogHandlers };
