import {
  AlertTriangle,
  Check,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDeadlineLabel, isTaskOverdue } from '../utils/dateTime';
import type { Priority, Task } from '../utils/types';

interface TaskBoardProps {
  userName: string;
  tasks: Task[];
  now: Date;
  compact?: boolean;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onViewAll?: () => void;
}

type TaskFilter = 'all' | 'pending' | 'completed' | 'overdue';

const PRIORITY_STYLES: Record<
  Priority,
  { dot: string; label: string; text: string }
> = {
  high: {
    dot: 'bg-red-500',
    label: 'High',
    text: 'text-red-600 dark:text-red-400',
  },
  medium: {
    dot: 'bg-amber-500',
    label: 'Medium',
    text: 'text-amber-600 dark:text-amber-400',
  },
  low: {
    dot: 'bg-emerald-500',
    label: 'Low',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
};

export function TaskBoard({
  userName,
  tasks,
  now,
  compact = false,
  onAddTask,
  onEditTask,
  onToggleComplete,
  onDeleteTask,
  onViewAll,
}: TaskBoardProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const overdue = isTaskOverdue(task, now);
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (filter === 'overdue' && !overdue) return false;
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !task.notes.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery, now]);

  const cleanName = userName.trim() || 'Felix';

  return (
    <section
      aria-label="Task List"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md flex flex-col"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {cleanName}&apos;s Tasks
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track daily assignments, deadlines, and priority follow-ups
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {compact && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="rounded-lg border border-slate-300 dark:border-white/15 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          )}
          <button
            type="button"
            onClick={onAddTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900/90 p-1"
          role="tablist"
          aria-label="Filter tasks"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'overdue', label: 'Overdue' },
              { id: 'completed', label: 'Completed' },
            ] as { id: TaskFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/90 py-1.5 pl-8 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Task Rows */}
      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
        {filteredTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No tasks match this view.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add a new task or adjust your filter to see other items.
            </p>
            <button
              type="button"
              onClick={onAddTask}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-white/15 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Task</span>
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const overdue = isTaskOverdue(task, now);
            const pStyle = PRIORITY_STYLES[task.priority];

            return (
              <div
                key={task.id}
                className="group flex items-start justify-between gap-4 py-3.5 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.03] px-2 -mx-2 rounded-lg"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task)}
                    aria-label={
                      task.completed
                        ? `Reopen "${task.title}"`
                        : `Complete "${task.title}"`
                    }
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                      task.completed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-transparent hover:border-indigo-500'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>

                      {overdue && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>OVERDUE</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`inline-flex items-center gap-1.5 font-medium ${pStyle.text}`}>
                        <span className={`h-2 w-2 rounded-full ${pStyle.dot}`} />
                        {pStyle.label} Priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatDeadlineLabel(task.deadline)}
                      </span>
                    </div>

                    {task.notes && (
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label={`Edit "${task.title}"`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task)}
                    aria-label={`Delete "${task.title}"`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
