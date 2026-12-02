import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  Reminder,
  Task,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../utils/types';
import { validateExternalAppUrl } from '../utils/urlValidator';

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const storageService = {
  isElectron(): boolean {
    return Boolean(typeof window !== 'undefined' && window.felixDesktop?.isElectron);
  },

  async getTasks(): Promise<Task[]> {
    if (window.felixDesktop) {
      return window.felixDesktop.getTasks();
    }
    return apiJson<Task[]>('/api/tasks');
  },

  async createTask(input: CreateTaskInput): Promise<Task> {
    if (window.felixDesktop) {
      return window.felixDesktop.createTask(input);
    }
    return apiJson<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task | null> {
    if (window.felixDesktop) {
      return window.felixDesktop.updateTask(id, input);
    }
    return apiJson<Task>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  async deleteTask(id: string): Promise<{ deleted: boolean }> {
    if (window.felixDesktop) {
      return window.felixDesktop.deleteTask(id);
    }
    return apiJson<{ deleted: boolean }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getReminders(): Promise<Reminder[]> {
    if (window.felixDesktop) {
      return window.felixDesktop.getReminders();
    }
    return apiJson<Reminder[]>('/api/reminders');
  },

  async createReminder(input: CreateReminderInput): Promise<Reminder> {
    if (window.felixDesktop) {
      return window.felixDesktop.createReminder(input);
    }
    return apiJson<Reminder>('/api/reminders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateReminder(id: string, input: UpdateReminderInput): Promise<Reminder | null> {
    if (window.felixDesktop) {
      return window.felixDesktop.updateReminder(id, input);
    }
    return apiJson<Reminder>(`/api/reminders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  async deleteReminder(id: string): Promise<{ deleted: boolean }> {
    if (window.felixDesktop) {
      return window.felixDesktop.deleteReminder(id);
    }
    return apiJson<{ deleted: boolean }>(`/api/reminders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getSettings(): Promise<AppSettings> {
    if (window.felixDesktop) {
      return window.felixDesktop.getSettings();
    }
    return apiJson<AppSettings>('/api/settings');
  },

  async saveSettings(input: Partial<AppSettings>): Promise<AppSettings> {
    if (window.felixDesktop) {
      return window.felixDesktop.saveSettings(input);
    }
    return apiJson<AppSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  async setFullscreen(enabled: boolean): Promise<boolean> {
    if (window.felixDesktop) {
      const res = await window.felixDesktop.setFullscreen(enabled);
      return res.fullscreen;
    }
    if (enabled) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      return true;
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
      return false;
    }
  },

  async setDesktopDisplayMode(
    enabled: boolean,
    keepBehind = true,
  ): Promise<{ desktopDisplayMode: boolean; keepBehindWindows: boolean }> {
    if (window.felixDesktop) {
      return window.felixDesktop.setDesktopDisplayMode(enabled, keepBehind);
    }
    const saved = await this.saveSettings({
      desktopDisplayMode: enabled,
      keepBehindWindows: keepBehind,
    });
    return {
      desktopDisplayMode: saved.desktopDisplayMode,
      keepBehindWindows: saved.keepBehindWindows,
    };
  },

  async sendToBack(): Promise<boolean> {
    if (window.felixDesktop) {
      const res = await window.felixDesktop.sendToBack();
      return res.sent;
    }
    return false;
  },

  async setLaunchAtStartup(enabled: boolean): Promise<{ launchAtStartup: boolean; supported: boolean }> {
    if (window.felixDesktop) {
      return window.felixDesktop.setLaunchAtStartup(enabled);
    }
    await this.saveSettings({ launchAtStartup: enabled });
    return { launchAtStartup: enabled, supported: false };
  },

  async openExternalApplication(url: string): Promise<{ opened: boolean; error?: string }> {
    const check = validateExternalAppUrl(url);
    if (!check.valid) {
      return { opened: false, error: check.error };
    }
    if (!check.normalized) {
      return { opened: false, error: 'URL_NOT_CONFIGURED' };
    }
    if (window.felixDesktop) {
      return window.felixDesktop.openExternalUrl(check.normalized);
    }
    const win = window.open(check.normalized, '_blank', 'noopener,noreferrer');
    if (!win) {
      return {
        opened: false,
        error: 'Popup blocked by browser. Please allow opening external tabs or copy the URL from Settings.',
      };
    }
    return { opened: true };
  },
};
