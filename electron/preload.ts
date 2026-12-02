import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  FelixDesktopBridge,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../src/utils/types';

const bridge: FelixDesktopBridge = {
  isElectron: true,
  getTasks: () => ipcRenderer.invoke('tasks:list'),
  createTask: (input: CreateTaskInput) => ipcRenderer.invoke('tasks:create', input),
  updateTask: (id: string, input: UpdateTaskInput) => ipcRenderer.invoke('tasks:update', id, input),
  deleteTask: (id: string) => ipcRenderer.invoke('tasks:delete', id),

  getReminders: () => ipcRenderer.invoke('reminders:list'),
  createReminder: (input: CreateReminderInput) => ipcRenderer.invoke('reminders:create', input),
  updateReminder: (id: string, input: UpdateReminderInput) =>
    ipcRenderer.invoke('reminders:update', id, input),
  deleteReminder: (id: string) => ipcRenderer.invoke('reminders:delete', id),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (input: Partial<AppSettings>) => ipcRenderer.invoke('settings:save', input),

  setFullscreen: (enabled: boolean) => ipcRenderer.invoke('window:setFullscreen', enabled),
  getFullscreen: () => ipcRenderer.invoke('window:getFullscreen'),

  setDesktopDisplayMode: (enabled: boolean, keepBehind?: boolean) =>
    ipcRenderer.invoke('desktop:setDisplayMode', enabled, keepBehind),
  sendToBack: () => ipcRenderer.invoke('desktop:sendToBack'),

  setLaunchAtStartup: (enabled: boolean) => ipcRenderer.invoke('startup:set', enabled),
  getLaunchAtStartup: () => ipcRenderer.invoke('startup:get'),

  showNotification: (payload: { title: string; body: string }) =>
    ipcRenderer.invoke('notification:show', payload),
  openExternalUrl: (url: string) => ipcRenderer.invoke('external:openUrl', url),
};

contextBridge.exposeInMainWorld('felixDesktop', bridge);
