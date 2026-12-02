import { Bell, Check, Edit3, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { getLocalDateString, getLocalTimeString } from '../utils/dateTime';
import type { CreateReminderInput, Priority, Reminder } from '../utils/types';

interface RemindersPageProps {
  reminders: Reminder[];
  notificationsEnabled: boolean;
  onCreateReminder: (input: CreateReminderInput) => Promise<void>;
  onUpdateReminder: (id: string, input: Partial<Reminder>) => Promise<void>;
  onDeleteReminder: (reminder: Reminder) => Promise<void>;
  onTestNotification: () => void;
}

export function RemindersPage({
  reminders,
  notificationsEnabled,
  onCreateReminder,
  onUpdateReminder,
  onDeleteReminder,
  onTestNotification,
}: RemindersPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getLocalDateString());
  const [time, setTime] = useState(getLocalTimeString());
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('high');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setDate(getLocalDateString());
    setTime(getLocalTimeString());
    setNotes('');
    setPriority('high');
    setError('');
  }

  function startEdit(rem: Reminder) {
    setEditingId(rem.id);
    setTitle(rem.title);
    setDate(rem.date);
    setTime(rem.time);
    setNotes(rem.notes);
    setPriority(rem.priority);
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date || !time) {
      setError('Title, date, and time are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await onUpdateReminder(editingId, {
          title: title.trim(),
          date,
          time,
          notes: notes.trim(),
          priority,
          triggered: false,
          dismissed: false,
        });
      } else {
        await onCreateReminder({
          title: title.trim(),
          date,
          time,
          notes: notes.trim(),
          priority,
        });
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save reminder.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Create / Edit Reminder Form */}
      <section className="xl:col-span-5 rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {editingId ? 'Edit Reminder' : 'New Office Reminder'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {notificationsEnabled
                ? 'Windows / Desktop notification alerts are enabled'
                : 'Desktop notifications are currently muted in Settings'}
            </p>
          </div>
          <button
            type="button"
            onClick={onTestNotification}
            className="rounded-lg border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Test Alert
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="rem-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Reminder Title
            </label>
            <input
              id="rem-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='e.g., Follow up invoice ABC.'
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="rem-date"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Date
              </label>
              <input
                id="rem-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="rem-time"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Time
              </label>
              <input
                id="rem-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="rem-priority"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Priority
            </label>
            <select
              id="rem-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="rem-notes"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Notes
            </label>
            <textarea
              id="rem-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional reminder context..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 dark:border-white/15 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{saving ? 'Saving...' : editingId ? 'Save Reminder' : 'Schedule Reminder'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right: All Saved Reminders */}
      <section className="xl:col-span-7 rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Scheduled Reminders
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Persisted locally in SQLite · Automatically checked every 10 seconds
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {reminders.length} total
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
          {reminders.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No reminders saved yet. Use the form on the left to schedule one.
            </p>
          ) : (
            reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex items-start justify-between gap-4 py-3.5"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Bell
                    className={`h-4 w-4 shrink-0 mt-1 ${
                      rem.dismissed
                        ? 'text-slate-400'
                        : rem.priority === 'high'
                          ? 'text-red-500'
                          : rem.priority === 'medium'
                            ? 'text-amber-500'
                            : 'text-emerald-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        rem.dismissed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="mt-0.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {rem.date} · {rem.time} ·{' '}
                      <span className="capitalize">{rem.priority}</span> priority
                      {rem.dismissed ? ' · Dismissed' : rem.triggered ? ' · Triggered' : ' · Active'}
                    </p>
                    {rem.notes && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {rem.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateReminder(rem.id, {
                        dismissed: !rem.dismissed,
                        triggered: !rem.dismissed ? rem.triggered : false,
                      })
                    }
                    title={rem.dismissed ? 'Reactivate reminder' : 'Dismiss reminder'}
                    aria-label={rem.dismissed ? 'Reactivate reminder' : 'Dismiss reminder'}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-emerald-100 hover:text-emerald-700 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    {rem.dismissed ? (
                      <RotateCcw className="h-4 w-4" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(rem)}
                    aria-label={`Edit "${rem.title}"`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteReminder(rem)}
                    aria-label={`Delete "${rem.title}"`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
