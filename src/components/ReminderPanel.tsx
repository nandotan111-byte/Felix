import { Bell, Check, Plus, Trash2 } from 'lucide-react';
import type { Reminder } from '../utils/types';

interface ReminderPanelProps {
  reminders: Reminder[];
  onManageReminders: () => void;
  onDismissReminder: (reminder: Reminder) => void;
  onDeleteReminder: (reminder: Reminder) => void;
  onTestNotification: () => void;
}

export function ReminderPanel({
  reminders,
  onManageReminders,
  onDismissReminder,
  onDeleteReminder,
  onTestNotification,
}: ReminderPanelProps) {
  const activeReminders = reminders.filter((r) => !r.dismissed);

  return (
    <section
      aria-label="Upcoming Reminders"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Reminders
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Triggers desktop notification when scheduled time arrives
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTestNotification}
            className="rounded-lg border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Test Alert
          </button>
          <button
            type="button"
            onClick={onManageReminders}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Manage</span>
          </button>
        </div>
      </div>

      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
        {activeReminders.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No active reminders scheduled.
            </p>
          </div>
        ) : (
          activeReminders.slice(0, 4).map((rem) => (
            <div
              key={rem.id}
              className="flex items-start justify-between gap-3 py-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <Bell
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    rem.priority === 'high'
                      ? 'text-red-500'
                      : rem.priority === 'medium'
                        ? 'text-amber-500'
                        : 'text-emerald-500'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {rem.title}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {rem.date} · {rem.time}
                    {rem.triggered && ' · Alerted'}
                  </p>
                  {rem.notes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {rem.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onDismissReminder(rem)}
                  title="Mark dismissed"
                  aria-label={`Dismiss "${rem.title}"`}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-emerald-100 hover:text-emerald-700 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteReminder(rem)}
                  title="Delete reminder"
                  aria-label={`Delete "${rem.title}"`}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
