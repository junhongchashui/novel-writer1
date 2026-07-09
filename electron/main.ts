import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { join } from 'path';
import { initDatabase, closeDatabase } from './database/db';
import { registerProjectHandlers } from './ipc/projectHandlers';
import { registerFileHandlers } from './ipc/fileHandlers';
import { registerDialogHandlers } from './ipc/dialogHandlers';
import { registerChatHandlers } from './ipc/chatHandlers';
import { registerAuthHandlers } from './ipc/authHandlers';
import { registerUserHandlers } from './ipc/userHandlers';
import { registerRoleHandlers } from './ipc/roleHandlers';
import { registerFingerprintHandlers } from './ipc/fingerprintHandlers';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 600,
    title: '小说写作助手',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  initDatabase();
  registerAuthHandlers();
  registerUserHandlers();
  registerRoleHandlers();
  registerProjectHandlers();
  registerFileHandlers();
  registerDialogHandlers();
  registerChatHandlers();
  registerFingerprintHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
}).catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  dialog.showErrorBox('启动失败', `应用初始化失败：${message}`);
  app.quit();
});

app.on('before-quit', () => {
  closeDatabase();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
