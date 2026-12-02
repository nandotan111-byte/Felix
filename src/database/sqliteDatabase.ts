import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  Reminder,
  Task,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../utils/types.ts';
import { addDaysToLocalDate, getLocalDateString } from '../utils/dateTime.ts';
import { validateExternalAppUrl } from '../utils/urlValidator.ts';

export const DEFAULT_SETTINGS: AppSettings = {
  userName: 'Felix',
  greetingPrefix: '',
  theme: 'dark',
  clockFormat: '24h',
  showGreetingOnStart: true,
  skipGreetingAnimation: false,
  launchAtStartup: false,
  officeDisplayMode: false,
  desktopDisplayMode: false,
  keepBehindWindows: true,
  notificationsEnabled: true,
  backgroundPreset: 'demon-slayer-wisteria',
  sbiInvoiceTaxUrl: '',
  receivingDistributionUrl: '',
};

interface TaskRow {
  id: string;
  title: string;
  notes: string;
  priority: 'high' | 'medium' | 'low';
  deadline: string;
  completed: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ReminderRow {
  id: string;
  title: string;
  date: string;
  time: string;
  notes: string;
  priority: 'high' | 'medium' | 'low';
  triggered: number;
  dismissed: number;
  created_at: string;
  updated_at: string;
}

interface SettingRow {
  key: string;
  value: string;
}

export class FelixSqliteDatabase {
  private db: Database.Database;

  constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.initSchema();
    this.seedInitialDataIfEmpty();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL DEFAULT 'medium',
        deadline TEXT NOT NULL DEFAULT '',
        completed INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS reminders (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL DEFAULT 'medium',
        triggered INTEGER NOT NULL DEFAULT 0,
        dismissed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }

  private seedInitialDataIfEmpty(): void {
    const initialized = this.db
      .prepare('SELECT value FROM meta WHERE key = ?')
      .get('seeded_v1') as { value: string } | undefined;

    if (initialized) return;

    const nowIso = new Date().toISOString();
    const today = getLocalDateString();
    const yesterday = addDaysToLocalDate(-1);
    const tomorrow = addDaysToLocalDate(1);

    const insertTask = this.db.prepare(`
      INSERT INTO tasks (id, title, notes, priority, deadline, completed, completed_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedTasks = [
      {
        title: 'Check incoming invoices',
        notes: 'Verify vendor batch from Finance inbox and match PO numbers.',
        priority: 'high',
        deadline: `${today}T10:30`,
        completed: 1,
        completedAt: nowIso,
      },
      {
        title: 'Follow up pending tax invoice',
        notes: 'Confirm e-Faktur revision status with vendor accounting team.',
        priority: 'high',
        deadline: `${yesterday}T16:00`,
        completed: 0,
        completedAt: null,
      },
      {
        title: 'Distribute documents',
        notes: 'Route signed receiving copies to Procurement and Warehouse.',
        priority: 'medium',
        deadline: `${today}T15:00`,
        completed: 0,
        completedAt: null,
      },
      {
        title: 'Submit daily report',
        notes: 'Compile end-of-day invoice reconciliation summary for management.',
        priority: 'medium',
        deadline: `${today}T17:30`,
        completed: 0,
        completedAt: null,
      },
      {
        title: 'Archive completed tax receipts',
        notes: 'Organize monthly physical and digital tax folders.',
        priority: 'low',
        deadline: `${tomorrow}T12:00`,
        completed: 0,
        completedAt: null,
      },
    ];

    const insertReminder = this.db.prepare(`
      INSERT INTO reminders (id, title, date, time, notes, priority, triggered, dismissed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedReminders = [
      {
        title: 'Follow up invoice ABC.',
        date: today,
        time: '14:00',
        notes: 'Confirm payment schedule and tax invoice attachment.',
        priority: 'high',
      },
      {
        title: 'Receiving & Distribution cutoff',
        date: today,
        time: '16:30',
        notes: 'Ensure all afternoon documents are logged before courier pickup.',
        priority: 'medium',
      },
    ];

    const tx = this.db.transaction(() => {
      for (const task of seedTasks) {
        insertTask.run(
          crypto.randomUUID(),
          task.title,
          task.notes,
          task.priority,
          task.deadline,
          task.completed,
          task.completedAt,
          nowIso,
          nowIso,
        );
      }

      for (const rem of seedReminders) {
        insertReminder.run(
          crypto.randomUUID(),
          rem.title,
          rem.date,
          rem.time,
          rem.notes,
          rem.priority,
          0,
          0,
          nowIso,
          nowIso,
        );
      }

      const insertSetting = this.db.prepare(
        'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      );
      for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
        insertSetting.run(k, JSON.stringify(v));
      }

      this.db
        .prepare('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)')
        .run('seeded_v1', nowIso);
    });

    tx();
  }

  private mapTaskRow(row: TaskRow): Task {
    return {
      id: row.id,
      title: row.title,
      notes: row.notes,
      priority: row.priority,
      deadline: row.deadline,
      completed: Boolean(row.completed),
      completedAt: row.completed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapReminderRow(row: ReminderRow): Reminder {
    return {
      id: row.id,
      title: row.title,
      date: row.date,
      time: row.time,
      notes: row.notes,
      priority: row.priority,
      triggered: Boolean(row.triggered),
      dismissed: Boolean(row.dismissed),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  getTasks(): Task[] {
    const rows = this.db
      .prepare('SELECT * FROM tasks ORDER BY completed ASC, deadline ASC, created_at DESC')
      .all() as TaskRow[];
    return rows.map((r) => this.mapTaskRow(r));
  }

  createTask(input: CreateTaskInput): Task {
    const title = String(input.title ?? '').trim();
    if (!title) {
      throw new Error('Task title is required');
    }
    const priority =
      input.priority === 'high' || input.priority === 'medium' || input.priority === 'low'
        ? input.priority
        : 'medium';
    const notes = String(input.notes ?? '').trim();
    const deadline = String(input.deadline ?? '').trim();
    const id = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO tasks (id, title, notes, priority, deadline, completed, completed_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 0, NULL, ?, ?)`,
      )
      .run(id, title, notes, priority, deadline, nowIso, nowIso);

    const row = this.db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow;
    return this.mapTaskRow(row);
  }

  updateTask(id: string, input: UpdateTaskInput): Task | null {
    const existing = this.db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as
      | TaskRow
      | undefined;
    if (!existing) return null;

    const title =
      input.title !== undefined ? String(input.title).trim() || existing.title : existing.title;
    const notes = input.notes !== undefined ? String(input.notes).trim() : existing.notes;
    const priority =
      input.priority === 'high' || input.priority === 'medium' || input.priority === 'low'
        ? input.priority
        : existing.priority;
    const deadline =
      input.deadline !== undefined ? String(input.deadline).trim() : existing.deadline;
    const completed =
      input.completed !== undefined ? (input.completed ? 1 : 0) : existing.completed;
    const nowIso = new Date().toISOString();
    const completedAt =
      input.completed !== undefined
        ? input.completed
          ? nowIso
          : null
        : existing.completed_at;

    this.db
      .prepare(
        `UPDATE tasks
         SET title = ?, notes = ?, priority = ?, deadline = ?, completed = ?, completed_at = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(title, notes, priority, deadline, completed, completedAt, nowIso, id);

    const updated = this.db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow;
    return this.mapTaskRow(updated);
  }

  deleteTask(id: string): boolean {
    const result = this.db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return result.changes > 0;
  }

  getReminders(): Reminder[] {
    const rows = this.db
      .prepare('SELECT * FROM reminders ORDER BY dismissed ASC, date ASC, time ASC')
      .all() as ReminderRow[];
    return rows.map((r) => this.mapReminderRow(r));
  }

  createReminder(input: CreateReminderInput): Reminder {
    const title = String(input.title ?? '').trim();
    const date = String(input.date ?? '').trim();
    const time = String(input.time ?? '').trim();
    if (!title || !date || !time) {
      throw new Error('Reminder title, date, and time are required');
    }
    const priority =
      input.priority === 'high' || input.priority === 'medium' || input.priority === 'low'
        ? input.priority
        : 'medium';
    const notes = String(input.notes ?? '').trim();
    const id = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO reminders (id, title, date, time, notes, priority, triggered, dismissed, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
      )
      .run(id, title, date, time, notes, priority, nowIso, nowIso);

    const row = this.db.prepare('SELECT * FROM reminders WHERE id = ?').get(id) as ReminderRow;
    return this.mapReminderRow(row);
  }

  updateReminder(id: string, input: UpdateReminderInput): Reminder | null {
    const existing = this.db.prepare('SELECT * FROM reminders WHERE id = ?').get(id) as
      | ReminderRow
      | undefined;
    if (!existing) return null;

    const title =
      input.title !== undefined ? String(input.title).trim() || existing.title : existing.title;
    const date = input.date !== undefined ? String(input.date).trim() : existing.date;
    const time = input.time !== undefined ? String(input.time).trim() : existing.time;
    const notes = input.notes !== undefined ? String(input.notes).trim() : existing.notes;
    const priority =
      input.priority === 'high' || input.priority === 'medium' || input.priority === 'low'
        ? input.priority
        : existing.priority;
    const triggered =
      input.triggered !== undefined ? (input.triggered ? 1 : 0) : existing.triggered;
    const dismissed =
      input.dismissed !== undefined ? (input.dismissed ? 1 : 0) : existing.dismissed;
    const nowIso = new Date().toISOString();

    this.db
      .prepare(
        `UPDATE reminders
         SET title = ?, date = ?, time = ?, notes = ?, priority = ?, triggered = ?, dismissed = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(title, date, time, notes, priority, triggered, dismissed, nowIso, id);

    const updated = this.db.prepare('SELECT * FROM reminders WHERE id = ?').get(id) as ReminderRow;
    return this.mapReminderRow(updated);
  }

  deleteReminder(id: string): boolean {
    const result = this.db.prepare('DELETE FROM reminders WHERE id = ?').run(id);
    return result.changes > 0;
  }

  getSettings(): AppSettings {
    const rows = this.db.prepare('SELECT key, value FROM settings').all() as SettingRow[];
    const merged: AppSettings = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      if (row.key in merged) {
        try {
          const parsed = JSON.parse(row.value);
          (merged as unknown as Record<string, unknown>)[row.key] = parsed;
        } catch {
          // Ignore malformed value and retain default
        }
      }
    }
    return merged;
  }

  saveSettings(input: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const next: AppSettings = { ...current };

    if (typeof input.userName === 'string') {
      next.userName = input.userName.trim().slice(0, 60) || 'Felix';
    }
    if (typeof input.greetingPrefix === 'string') {
      next.greetingPrefix = input.greetingPrefix.trim().slice(0, 60);
    }
    if (input.theme === 'dark' || input.theme === 'light') {
      next.theme = input.theme;
    }
    if (input.clockFormat === '24h' || input.clockFormat === '12h') {
      next.clockFormat = input.clockFormat;
    }
    if (typeof input.showGreetingOnStart === 'boolean') {
      next.showGreetingOnStart = input.showGreetingOnStart;
    }
    if (typeof input.skipGreetingAnimation === 'boolean') {
      next.skipGreetingAnimation = input.skipGreetingAnimation;
    }
    if (typeof input.launchAtStartup === 'boolean') {
      next.launchAtStartup = input.launchAtStartup;
    }
    if (typeof input.officeDisplayMode === 'boolean') {
      next.officeDisplayMode = input.officeDisplayMode;
    }
    if (typeof input.desktopDisplayMode === 'boolean') {
      next.desktopDisplayMode = input.desktopDisplayMode;
    }
    if (typeof input.keepBehindWindows === 'boolean') {
      next.keepBehindWindows = input.keepBehindWindows;
    }
    if (typeof input.notificationsEnabled === 'boolean') {
      next.notificationsEnabled = input.notificationsEnabled;
    }
    if (
      input.backgroundPreset === 'demon-slayer-wisteria' ||
      input.backgroundPreset === 'demon-slayer-water' ||
      input.backgroundPreset === 'corporate-obsidian'
    ) {
      next.backgroundPreset = input.backgroundPreset;
    }
    if (typeof input.sbiInvoiceTaxUrl === 'string') {
      const check = validateExternalAppUrl(input.sbiInvoiceTaxUrl);
      if (!check.valid) {
        throw new Error(check.error ?? 'Invalid SBI Invoice & Tax Desk URL');
      }
      next.sbiInvoiceTaxUrl = check.normalized;
    }
    if (typeof input.receivingDistributionUrl === 'string') {
      const check = validateExternalAppUrl(input.receivingDistributionUrl);
      if (!check.valid) {
        throw new Error(check.error ?? 'Invalid Receiving Invoice & Distribution System URL');
      }
      next.receivingDistributionUrl = check.normalized;
    }

    const upsert = this.db.prepare(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    );
    const tx = this.db.transaction(() => {
      for (const [k, v] of Object.entries(next)) {
        upsert.run(k, JSON.stringify(v));
      }
    });
    tx();

    return next;
  }

  close(): void {
    this.db.close();
  }
}
