import { CheckCircle2 } from 'lucide-react';

interface DailyProgressCardProps {
  userName: string;
  completedCount: number;
  totalCount: number;
}

export function DailyProgressCard({
  userName,
  completedCount,
  totalCount,
}: DailyProgressCardProps) {
  const cleanName = userName.trim() || 'Felix';
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allCompleted = totalCount > 0 && completedCount === totalCount;

  return (
    <section
      aria-label="Daily Progress"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md flex flex-col justify-between"
    >
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {cleanName}&apos;s Daily Progress
          </h2>
          <span className="font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">
            {percentage}%
          </span>
        </div>

        <div
          className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              allCompleted
                ? 'bg-emerald-500'
                : 'bg-indigo-600 dark:bg-indigo-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-3 font-mono text-sm text-slate-600 dark:text-slate-300 tabular-nums">
          {completedCount} / {totalCount} Tasks Completed
        </p>
      </div>

      {allCompleted ? (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
          <div>
            <p className="font-semibold">
              🎉 Great job, {cleanName}!
            </p>
            <p className="text-xs mt-0.5 opacity-90">
              All tasks completed for today.
            </p>
          </div>
        </div>
      ) : totalCount === 0 ? (
        <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
          Add tasks to track today&apos;s completion rate automatically.
        </p>
      ) : (
        <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
          Progress updates automatically as you complete tasks.
        </p>
      )}
    </section>
  );
}
