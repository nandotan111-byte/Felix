import { Layers, Monitor } from 'lucide-react';
import { DailyProgressCard } from '../components/DailyProgressCard';
import {
  NeedsAttentionCard,
  type AttentionCategory,
} from '../components/NeedsAttentionCard';
import { QuickAccessPanel } from '../components/QuickAccessPanel';
import { ReminderPanel } from '../components/ReminderPanel';
import { SbiIntegrationCard } from '../components/SbiIntegrationCard';
import { TaskBoard } from '../components/TaskBoard';
import { TodayClockCard } from '../components/TodayClockCard';
import { isTaskDueToday, isTaskOverdue } from '../utils/dateTime';
import { getSmartGreeting } from '../utils/greetingLogic';
import type {
  AppPage,
  AppSettings,
  Reminder,
  SbiDashboardSummary,
  Task,
} from '../utils/types';

interface DashboardPageProps {
  now: Date;
  settings: AppSettings;
  tasks: Task[];
  reminders: Reminder[];
  sbiSummary: SbiDashboardSummary;
  onNavigate: (page: AppPage) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTaskComplete: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onSelectAttention: (category: AttentionCategory) => void;
  onDismissReminder: (reminder: Reminder) => void;
  onDeleteReminder: (reminder: Reminder) => void;
  onTestNotification: () => void;
  onOpenExternal: (url: string, label: string) => void;
  onToggleDesktopMode: () => void;
  onSendBehindApps: () => void;
}

export function DashboardPage({
  now,
  settings,
  tasks,
  reminders,
  sbiSummary,
  onNavigate,
  onAddTask,
  onEditTask,
  onToggleTaskComplete,
  onDeleteTask,
  onSelectAttention,
  onDismissReminder,
  onDeleteReminder,
  onTestNotification,
  onOpenExternal,
  onToggleDesktopMode,
  onSendBehindApps,
}: DashboardPageProps) {
  const smartGreeting = getSmartGreeting(
    settings.userName,
    tasks,
    settings.greetingPrefix,
    now,
  );

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const overdueTaskList = tasks.filter((t) => isTaskOverdue(t, now));
  const tasksTodayCount = tasks.filter((t) => !t.completed && isTaskDueToday(t, now)).length || pendingTasks;

  return (
    <div className="space-y-6">
      {/* Smart Greeting Header */}
      <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 px-6 py-5 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {smartGreeting.headline}
            </h1>
            <p className="mt-1 text-sm md:text-base font-medium text-slate-700 dark:text-slate-200">
              {smartGreeting.smartLine}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Welcome back to your office dashboard · PT. Samudera Berlian Intan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDesktopMode}
              title="Display dashboard cleanly on your monitor work area without altering desktop icons or layout"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                settings.desktopDisplayMode
                  ? 'border-indigo-500 bg-indigo-600/15 text-indigo-700 dark:text-indigo-200'
                  : 'border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>
                {settings.desktopDisplayMode
                  ? 'Desktop Monitor: On'
                  : 'Desktop Monitor Mode'}
              </span>
            </button>

            {settings.desktopDisplayMode && (
              <button
                type="button"
                onClick={onSendBehindApps}
                title="Keep dashboard behind active work windows"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-white/15 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Send Behind Apps</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Real-time Clock & Task Counters */}
      <TodayClockCard
        now={now}
        clockFormat={settings.clockFormat}
        totalTasks={totalTasks}
        completedTasks={completedTasks}
        pendingTasks={pendingTasks}
        overdueTasks={overdueTaskList.length}
      />

      {/* Main 12-column Corporate Desktop Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column: Todo List + SBI Integration */}
        <div className="xl:col-span-7 space-y-6">
          <TaskBoard
            userName={settings.userName}
            tasks={tasks}
            now={now}
            compact
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onToggleComplete={onToggleTaskComplete}
            onDeleteTask={onDeleteTask}
            onViewAll={() => onNavigate('tasks')}
          />

          <SbiIntegrationCard
            settings={settings}
            summary={sbiSummary}
            tasksTodayCount={tasksTodayCount}
            overdueTasksCount={overdueTaskList.length}
            onOpenExternal={onOpenExternal}
            onOpenSettings={() => onNavigate('settings')}
          />
        </div>

        {/* Right Secondary Column: Progress + Attention + Reminders + Quick Access */}
        <div className="xl:col-span-5 space-y-6">
          <DailyProgressCard
            userName={settings.userName}
            completedCount={completedTasks}
            totalCount={totalTasks}
          />

          <NeedsAttentionCard
            userName={settings.userName}
            overdueTasks={overdueTaskList}
            sbiSummary={sbiSummary}
            onSelectCategory={onSelectAttention}
          />

          <ReminderPanel
            reminders={reminders}
            onManageReminders={() => onNavigate('reminders')}
            onDismissReminder={onDismissReminder}
            onDeleteReminder={onDeleteReminder}
            onTestNotification={onTestNotification}
          />

          <QuickAccessPanel
            settings={settings}
            onNavigate={onNavigate}
            onAddTask={onAddTask}
            onOpenExternal={onOpenExternal}
          />
        </div>
      </div>
    </div>
  );
}
