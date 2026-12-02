import {
  Bell,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  PlusCircle,
  Settings,
} from 'lucide-react';
import type { AppPage, AppSettings } from '../utils/types';

interface QuickAccessPanelProps {
  settings: AppSettings;
  onNavigate: (page: AppPage) => void;
  onAddTask: () => void;
  onOpenExternal: (url: string, appName: string) => void;
}

export function QuickAccessPanel({
  settings,
  onNavigate,
  onAddTask,
  onOpenExternal,
}: QuickAccessPanelProps) {
  const cleanName = settings.userName.trim() || 'Felix';

  return (
    <section
      aria-label="Quick Access"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white uppercase">
          {cleanName.toUpperCase()}&apos;S QUICK ACCESS
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          URLs configurable in Settings
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() =>
            onOpenExternal(settings.sbiInvoiceTaxUrl, 'SBI Invoice & Tax Desk')
          }
          className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] px-4 py-3 text-left hover:border-indigo-500/50 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <FileSpreadsheet className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                SBI Invoice &amp; Tax Desk
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {settings.sbiInvoiceTaxUrl ? 'Open application' : 'URL not configured'}
              </p>
            </div>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() =>
            onOpenExternal(
              settings.receivingDistributionUrl,
              'Receiving Invoice & Distribution System',
            )
          }
          className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] px-4 py-3 text-left hover:border-indigo-500/50 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Inbox className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                Receiving Invoice &amp; Distribution
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {settings.receivingDistributionUrl
                  ? 'Open application'
                  : 'URL not configured'}
              </p>
            </div>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] px-4 py-3 text-left hover:border-indigo-500/50 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
        >
          <ClipboardList className="h-4 w-4 shrink-0 text-slate-700 dark:text-slate-300" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              All Tasks
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Manage full task board
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onAddTask}
          className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] px-4 py-3 text-left hover:border-indigo-500/50 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              Add Task
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Create new office task
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] px-4 py-3 text-left hover:border-indigo-500/50 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
        >
          <Bell className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              Reminders
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Scheduled desktop alerts
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] px-4 py-3 text-left hover:border-indigo-500/50 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
        >
          <Settings className="h-4 w-4 shrink-0 text-slate-700 dark:text-slate-300" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              Settings
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              URLs, theme &amp; startup
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
