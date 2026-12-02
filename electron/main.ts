import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  Notification,
  screen,
  shell,
  Tray,
} from 'electron';
import path from 'node:path';
import { FelixSqliteDatabase } from '../src/database/sqliteDatabase';
import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../src/utils/types';
import { validateExternalAppUrl } from '../src/utils/urlValidator';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let db: FelixSqliteDatabase | null = null;
let isRecreatingWindow = false;
let isQuitting = false;

function getDb(): FelixSqliteDatabase {
  if (!db) {
    const dbPath = path.join(app.getPath('userData'), 'felix-office.db');
    db = new FelixSqliteDatabase(dbPath);
  }
  return db;
}

function createTrayIcon() {
  // Clean 16x16 diamond emblem SVG data URL for Windows System Tray
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <polygon points="8,5 24,5 29,12 16,28 3,12" fill="#2563EB" stroke="#E0F2FE" stroke-width="2"/>
    <polyline points="3,12 29,12" stroke="#E0F2FE" stroke-width="1.5" fill="none"/>
  </svg>`;
  return nativeImage.createFromDataURL(
    `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
  );
}

function sendWindowBehindActiveApps(): void {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.setAlwaysOnTop(false);
  mainWindow.blur();
  if (process.platform === 'win32') {
    // Yield focus cleanly so existing work windows stay in front without moving desktop icons
    mainWindow.minimize();
    mainWindow.restore();
    mainWindow.blur();
  }
}

function applyMonitorBounds(win: BrowserWindow, settings: AppSettings): void {
  if (settings.officeDisplayMode) {
    win.setFullScreen(true);
    return;
  }
  if (win.isFullScreen()) {
    win.setFullScreen(false);
  }
  if (settings.desktopDisplayMode) {
    // Fit strictly inside current monitor workArea so taskbar, icons, and monitor arrangement stay untouched
    const workArea = screen.getPrimaryDisplay().workArea;
    win.setBounds(workArea);
    win.setAlwaysOnTop(false);
    win.setSkipTaskbar(settings.keepBehindWindows);
    if (settings.keepBehindWindows) {
      win.blur();
    }
  } else {
    win.setSkipTaskbar(false);
  }
}

function createMainWindow(): void {
  const settings = getDb().getSettings();
  const workArea = screen.getPrimaryDisplay().workArea;

  const isDesktopMode = settings.desktopDisplayMode && !settings.officeDisplayMode;

  mainWindow = new BrowserWindow({
    x: isDesktopMode ? workArea.x : undefined,
    y: isDesktopMode ? workArea.y : undefined,
    width: isDesktopMode ? workArea.width : Math.min(1440, workArea.width),
    height: isDesktopMode ? workArea.height : Math.min(900, workArea.height),
    minWidth: 1100,
    minHeight: 680,
    title: 'Felix Office Assistant — PT. Samudera Berlian Intan',
    backgroundColor: '#020617',
    frame: !isDesktopMode,
    autoHideMenuBar: true,
    fullscreen: settings.officeDisplayMode,
    skipTaskbar: isDesktopMode && settings.keepBehindWindows,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Prevent arbitrary in-app navigation to external URLs
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const check = validateExternalAppUrl(url);
    if (check.valid && check.normalized) {
      void shell.openExternal(check.normalized);
    }
    return { action: 'deny' };
  });

  mainWindow.once('ready-to-show', () => {
    if (!mainWindow) return;
    if (isDesktopMode && settings.keepBehindWindows) {
      mainWindow.showInactive();
    } else {
      mainWindow.show();
    }
    applyMonitorBounds(mainWindow, settings);
  });

  const devUrl = process.env.ELECTRON_RENDERER_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function recreateMainWindowForFrameChange(): void {
  if (!mainWindow) {
    createMainWindow();
    return;
  }
  isRecreatingWindow = true;
  mainWindow.close();
  createMainWindow();
  isRecreatingWindow = false;
}

function setupTray(): void {
  if (tray) return;
  tray = new Tray(createTrayIcon());
  tray.setToolTip('Felix Office Assistant — PT. Samudera Berlian Intan');

  const buildMenu = () => {
    const settings = getDb().getSettings();
    return Menu.buildFromTemplate([
      {
        label: 'Show Felix Office Assistant',
        click: () => {
          if (!mainWindow) createMainWindow();
          mainWindow?.show();
          mainWindow?.focus();
        },
      },
      {
        label: settings.desktopDisplayMode
          ? 'Switch to Standard Window'
          : 'Switch to Desktop Monitor Mode',
        click: () => {
          const updated = getDb().saveSettings({
            desktopDisplayMode: !settings.desktopDisplayMode,
            officeDisplayMode: false,
          });
          recreateMainWindowForFrameChange();
          tray?.setContextMenu(buildMenu());
          if (mainWindow && updated.desktopDisplayMode && updated.keepBehindWindows) {
            mainWindow.blur();
          }
        },
      },
      {
        label: 'Send Behind Active Windows',
        click: () => {
          sendWindowBehindActiveApps();
        },
      },
      {
        label: settings.officeDisplayMode
          ? 'Exit Office Fullscreen'
          : 'Enter Office Fullscreen',
        click: () => {
          const nextFs = !settings.officeDisplayMode;
          getDb().saveSettings({ officeDisplayMode: nextFs });
          if (mainWindow) {
            mainWindow.setFullScreen(nextFs);
          }
          tray?.setContextMenu(buildMenu());
        },
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ]);
  };

  tray.setContextMenu(buildMenu());
  tray.on('click', () => {
    if (!mainWindow) createMainWindow();
    if (mainWindow?.isMinimized()) mainWindow.restore();
    mainWindow?.show();
    mainWindow?.focus();
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle('tasks:list', () => getDb().getTasks());
  ipcMain.handle('tasks:create', (_evt, input: CreateTaskInput) => getDb().createTask(input));
  ipcMain.handle('tasks:update', (_evt, id: string, input: UpdateTaskInput) =>
    getDb().updateTask(id, input),
  );
  ipcMain.handle('tasks:delete', (_evt, id: string) => ({
    deleted: getDb().deleteTask(id),
  }));

  ipcMain.handle('reminders:list', () => getDb().getReminders());
  ipcMain.handle('reminders:create', (_evt, input: CreateReminderInput) =>
    getDb().createReminder(input),
  );
  ipcMain.handle('reminders:update', (_evt, id: string, input: UpdateReminderInput) =>
    getDb().updateReminder(id, input),
  );
  ipcMain.handle('reminders:delete', (_evt, id: string) => ({
    deleted: getDb().deleteReminder(id),
  }));

  ipcMain.handle('settings:get', () => getDb().getSettings());
  ipcMain.handle('settings:save', (_evt, input: Partial<AppSettings>) => {
    const previous = getDb().getSettings();
    const saved = getDb().saveSettings(input);

    if (typeof input.launchAtStartup === 'boolean' && process.platform === 'win32') {
      app.setLoginItemSettings({
        openAtLogin: input.launchAtStartup,
        path: app.getPath('exe'),
      });
    }

    if (previous.desktopDisplayMode !== saved.desktopDisplayMode) {
      recreateMainWindowForFrameChange();
    } else if (mainWindow) {
      applyMonitorBounds(mainWindow, saved);
    }

    return saved;
  });

  ipcMain.handle('window:setFullscreen', (_evt, enabled: boolean) => {
    if (!mainWindow) return { fullscreen: false };
    mainWindow.setFullScreen(Boolean(enabled));
    return { fullscreen: mainWindow.isFullScreen() };
  });

  ipcMain.handle('window:getFullscreen', () => ({
    fullscreen: mainWindow ? mainWindow.isFullScreen() : false,
  }));

  ipcMain.handle(
    'desktop:setDisplayMode',
    (_evt, enabled: boolean, keepBehind = true) => {
      const previous = getDb().getSettings();
      const saved = getDb().saveSettings({
        desktopDisplayMode: Boolean(enabled),
        keepBehindWindows: Boolean(keepBehind),
        officeDisplayMode: enabled ? false : previous.officeDisplayMode,
      });

      if (previous.desktopDisplayMode !== saved.desktopDisplayMode) {
        recreateMainWindowForFrameChange();
      } else if (mainWindow) {
        applyMonitorBounds(mainWindow, saved);
      }

      return {
        desktopDisplayMode: saved.desktopDisplayMode,
        keepBehindWindows: saved.keepBehindWindows,
      };
    },
  );

  ipcMain.handle('desktop:sendToBack', () => {
    sendWindowBehindActiveApps();
    return { sent: true };
  });

  ipcMain.handle('startup:set', (_evt, enabled: boolean) => {
    const supported = process.platform === 'win32' || process.platform === 'darwin';
    if (supported) {
      app.setLoginItemSettings({
        openAtLogin: Boolean(enabled),
        path: app.getPath('exe'),
      });
    }
    getDb().saveSettings({ launchAtStartup: Boolean(enabled) });
    return { launchAtStartup: Boolean(enabled), supported };
  });

  ipcMain.handle('startup:get', () => {
    const supported = process.platform === 'win32' || process.platform === 'darwin';
    const settings = getDb().getSettings();
    if (supported) {
      const loginState = app.getLoginItemSettings();
      return {
        launchAtStartup: loginState.openAtLogin ?? settings.launchAtStartup,
        supported: true,
      };
    }
    return { launchAtStartup: settings.launchAtStartup, supported: false };
  });

  ipcMain.handle(
    'notification:show',
    (_evt, payload: { title?: string; body?: string }) => {
      if (!Notification.isSupported()) {
        return { sent: false };
      }
      const notification = new Notification({
        title: String(payload?.title || 'Felix Office Assistant').slice(0, 100),
        body: String(payload?.body || '').slice(0, 240),
      });
      notification.show();
      return { sent: true };
    },
  );

  ipcMain.handle('external:openUrl', async (_evt, rawUrl: string) => {
    const check = validateExternalAppUrl(String(rawUrl || ''));
    if (!check.valid || !check.normalized) {
      return { opened: false, error: check.error || 'URL is not configured.' };
    }
    await shell.openExternal(check.normalized);
    return { opened: true };
  });
}

app.setAppUserModelId('com.samuderaberlianintan.felixofficeassistant');

app.whenReady().then(() => {
  getDb();
  registerIpcHandlers();
  setupTray();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (isRecreatingWindow && !isQuitting) {
    return;
  }
  if (db) {
    db.close();
    db = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
