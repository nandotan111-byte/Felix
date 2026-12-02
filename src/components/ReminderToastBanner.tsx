import { Bell, Clock, X } from 'lucide-react';
import type { Reminder } from '../utils/types';

interface ReminderToastBannerProps {
  userName: string;
  activeAlert: Reminder | null;
  infoBanner: { title: string; message: string; actionLabel?: string; onAction?: () => void } | null;
  onDismissAlert: (reminder: Reminder) => void;
  onSnoozeAlert: (reminder: Reminder) => void;
  onCloseInfo: () => void;
}

export function ReminderToastBanner({
  userName,
  activeAlert,
  infoBanner,
  onDismissAlert,
  onSnoozeAlert,
  onCloseInfo,
}: ReminderToastBannerProps) {
  const cleanName = userName.trim() || 'Felix';

  if (!activeAlert && !infoBanner) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0">
      {activeAlert && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-slate-950/95 p-4 text-white shadow-2xl backdrop-blur-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {cleanName}, Reminder
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  &ldquo;{activeAlert.title}&rdquo;
                </p>
                {activeAlert.notes && (
                  <p className="mt-1 text-xs text-slate-300">{activeAlert.notes}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismissAlert(activeAlert)}
              aria-label="Dismiss reminder alert"
              className="rounded-md p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onSnoozeAlert(activeAlert)}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              <Clock className="h-3 w-3" />
              <span>Snooze 15m</span>
            </button>
            <button
              type="button"
              onClick={() => onDismissAlert(activeAlert)}
              className="rounded-md bg-amber-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {infoBanner && (
        <div
          role="status"
          className="rounded-xl border border-indigo-400/30 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-indigo-300">
                {infoBanner.title}
              </p>
              <p className="mt-1 text-xs text-slate-200">{infoBanner.message}</p>
            </div>
            <button
              type="button"
              onClick={onCloseInfo}
              aria-label="Close notification"
              className="rounded-md p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {infoBanner.actionLabel && infoBanner.onAction && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  infoBanner.onAction?.();
                  onCloseInfo();
                }}
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
              >
                {infoBanner.actionLabel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
