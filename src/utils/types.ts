export type Priority = 'high' | 'medium' | 'low';

export type ThemeMode = 'dark' | 'light';

export type ClockFormat = '24h' | '12h';

export type BackgroundPreset =
  | 'demon-slayer-wisteria'
  | 'demon-slayer-water'
  | 'corporate-obsidian';

export type AppPage = 'dashboard' | 'tasks' | 'reminders' | 'settings';

export interface Task {
  id: string;
  title: string;
  notes: string;
  priority: Priority;
  deadline: string; // YYYY-MM-DD or YYYY-MM-DDTHH:mm
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  notes: string;
  priority: Priority;
  deadline: string;
}

export interface UpdateTaskInput {
  title?: string;
  notes?: string;
  priority?: Priority;
  deadline?: string;
  completed?: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  notes: string;
  priority: Priority;
  triggered: boolean;
  dismissed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReminderInput {
  title: string;
  date: string;
  time: string;
  notes: string;
  priority: Priority;
}

export interface UpdateReminderInput {
  title?: string;
  date?: string;
  time?: string;
  notes?: string;
  priority?: Priority;
  triggered?: boolean;
  dismissed?: boolean;
}

export interface AppSettings {
  userName: string;
  greetingPrefix: string;
  theme: ThemeMode;
  clockFormat: ClockFormat;
  showGreetingOnStart: boolean;
  skipGreetingAnimation: boolean;
  launchAtStartup: boolean;
  officeDisplayMode: boolean;
  desktopDisplayMode: boolean;
  keepBehindWindows: boolean;
  notificationsEnabled: boolean;
  backgroundPreset: BackgroundPreset;
  sbiInvoiceTaxUrl: string;
  receivingDistributionUrl: string;
}

export interface SbiInvoiceItem {
  id: string;
  invoiceNumber: string;
  vendor: string;
  amountLabel: string;
  dueDate: string;
  status: 'Pending Review' | 'Waiting Approval' | 'Assigned' | 'Overdue';
  assignedTo: string;
}

export interface SbiTaxDocument {
  id: string;
  documentCode: string;
  counterparty: string;
  period: string;
  taxStatus: 'Pending Verification' | 'Faktur Ready' | 'Revision Needed';
}

export interface SbiDistributionItem {
  id: string;
  batchCode: string;
  department: string;
  documentCount: number;
  distributionStatus: 'In Transit' | 'Awaiting Receipt' | 'Distributed';
}

export interface SbiApprovalItem {
  id: string;
  reference: string;
  subject: string;
  requestedBy: string;
  status: 'Waiting Approval';
}

export interface SbiDashboardSummary {
  isDemoData: true;
  sourceLabel: 'DEMO DATA';
  pendingInvoicesCount: number;
  pendingTaxDocsCount: number;
  waitingApprovalsCount: number;
  assignedInvoicesCount: number;
  overdueSbiItemsCount: number;
  pendingInvoices: SbiInvoiceItem[];
  pendingTaxDocuments: SbiTaxDocument[];
  distributionItems: SbiDistributionItem[];
  waitingApprovals: SbiApprovalItem[];
}

export interface AttentionDetailItem {
  id: string;
  category: 'overdue-tasks' | 'pending-invoices' | 'pending-tax' | 'waiting-approvals';
  title: string;
  subtitle: string;
  statusLabel: string;
  severity: 'critical' | 'high' | 'medium';
  isDemoData: boolean;
}

export interface FelixDesktopBridge {
  isElectron: true;
  getTasks: () => Promise<Task[]>;
  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<{ deleted: boolean }>;
  getReminders: () => Promise<Reminder[]>;
  createReminder: (input: CreateReminderInput) => Promise<Reminder>;
  updateReminder: (id: string, input: UpdateReminderInput) => Promise<Reminder | null>;
  deleteReminder: (id: string) => Promise<{ deleted: boolean }>;
  getSettings: () => Promise<AppSettings>;
  saveSettings: (input: Partial<AppSettings>) => Promise<AppSettings>;
  setFullscreen: (enabled: boolean) => Promise<{ fullscreen: boolean }>;
  getFullscreen: () => Promise<{ fullscreen: boolean }>;
  setDesktopDisplayMode: (
    enabled: boolean,
    keepBehind?: boolean,
  ) => Promise<{ desktopDisplayMode: boolean; keepBehindWindows: boolean }>;
  sendToBack: () => Promise<{ sent: boolean }>;
  setLaunchAtStartup: (enabled: boolean) => Promise<{ launchAtStartup: boolean; supported: boolean }>;
  getLaunchAtStartup: () => Promise<{ launchAtStartup: boolean; supported: boolean }>;
  showNotification: (payload: { title: string; body: string }) => Promise<{ sent: boolean }>;
  openExternalUrl: (url: string) => Promise<{ opened: boolean; error?: string }>;
}

declare global {
  interface Window {
    felixDesktop?: FelixDesktopBridge;
  }
}
