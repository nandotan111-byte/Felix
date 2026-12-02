import { DailyProgressCard } from '../components/DailyProgressCard';
import { TaskBoard } from '../components/TaskBoard';
import { isTaskOverdue } from '../utils/dateTime';
import type { Task } from '../utils/types';

interface TasksPageProps {
  userName: string;
  tasks: Task[];
  now: Date;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTaskComplete: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

export function TasksPage({
  userName,
  tasks,
  now,
  onAddTask,
  onEditTask,
  onToggleTaskComplete,
  onDeleteTask,
}: TasksPageProps) {
  const completedCount = tasks.filter((t) => t.completed).length;
  const overdueCount = tasks.filter((t) => isTaskOverdue(t, now)).length;
  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md flex flex-col justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              All Office Tasks
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Add, edit, prioritize, and complete daily tasks stored in local SQLite.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 dark:border-white/10">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Pending</p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {pendingCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Overdue</p>
              <p className="mt-1 font-mono text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
                {overdueCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {completedCount}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <DailyProgressCard
            userName={userName}
            completedCount={completedCount}
            totalCount={tasks.length}
          />
        </div>
      </div>

      <TaskBoard
        userName={userName}
        tasks={tasks}
        now={now}
        onAddTask={onAddTask}
        onEditTask={onEditTask}
        onToggleComplete={onToggleTaskComplete}
        onDeleteTask={onDeleteTask}
      />
    </div>
  );
}
