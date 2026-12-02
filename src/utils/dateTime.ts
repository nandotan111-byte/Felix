import type { ClockFormat, Task } from './types.ts';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalTimeString(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function addDaysToLocalDate(days: number, baseDate: Date = new Date()): string {
  const copy = new Date(baseDate);
  copy.setDate(copy.getDate() + days);
  return getLocalDateString(copy);
}

export function formatRealTimeClock(date: Date, format: ClockFormat): string {
  return date.toLocaleTimeString('en-US', {
    hour12: format === '12h',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatWeekday(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatFullDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function parseDeadlineTimestamp(deadline: string): number | null {
  if (!deadline) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    const [y, m, d] = deadline.split('-').map(Number);
    // Date-only deadline expires at the end of that calendar day (23:59:59 local time)
    return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
  }
  const parsed = new Date(deadline);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
}

export function isTaskOverdue(task: Pick<Task, 'deadline' | 'completed'>, now: Date = new Date()): boolean {
  if (task.completed || !task.deadline) return false;
  const deadlineMs = parseDeadlineTimestamp(task.deadline);
  if (deadlineMs === null) return false;
  return now.getTime() > deadlineMs;
}

export function isTaskDueToday(task: Pick<Task, 'deadline'>, now: Date = new Date()): boolean {
  if (!task.deadline) return false;
  const todayPrefix = getLocalDateString(now);
  return task.deadline.startsWith(todayPrefix);
}

export function formatDeadlineLabel(deadline: string): string {
  if (!deadline) return 'No deadline';
  const hasTime = deadline.includes('T');
  const [datePart, timePart] = deadline.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return deadline;
  const dt = new Date(y, m - 1, d);
  const dateLabel = dt.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return hasTime && timePart ? `${dateLabel} · ${timePart.slice(0, 5)}` : dateLabel;
}
