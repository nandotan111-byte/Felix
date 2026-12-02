import {
  formatFullDate,
  formatRealTimeClock,
  formatWeekday,
} from '../utils/dateTime';
import type { ClockFormat } from '../utils/types';

interface TodayClockCardProps {
  now: Date;
  clockFormat: ClockFormat;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
}

export function TodayClockCard({
  now,
  clockFormat,
  totalTasks,
  completedTasks,
  pendingTasks,
  overdueTasks,
}: TodayClockCardProps) {
  const timeText = formatRealTimeClock(now, clockFormat);
  const weekdayText = formatWeekday(now);
  const fullDateText = formatFullDate(now);

  return (
    <section
      aria-label="Today Clock and Task Summary"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <p className="text-xs font-semibold tracking-widest text-indigo-600 dark:text-indigo-300">
            TODAY
          </p>
          <div className="mt-1 font-mono text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {timeText}
          </div>
          <p className="mt-1.5 text-sm md:text-base font-medium text-slate-600 dark:text-slate-300">
            {weekdayText}, {fullDateText}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200/80 dark:border-white/10 lg:pl-8">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Tasks
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {totalTasks}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Completed
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {completedTasks}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Remaining
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {pendingTasks}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-red-700 dark:text-red-400">
              Overdue
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
              {overdueTasks}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
