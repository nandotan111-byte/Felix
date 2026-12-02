import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AttentionDetailModal } from './components/AttentionDetailModal';
import type { AttentionCategory } from './components/NeedsAttentionCard';
import { ReminderToastBanner } from './components/ReminderToastBanner';
import { StartupGreeting } from './components/StartupGreeting';
import { TaskModal } from './components/TaskModal';
import { TopHeader } from './components/TopHeader';
import { DashboardPage } from './pages/DashboardPage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';
import { TasksPage } from './pages/TasksPage';
import { triggerDesktopNotification } from './services/notificationService';
import { fetchSbiDashboardSummary } from './services/sbiIntegrationService';
import { storageService } from './services/storageService';
import { getBackgroundOption } from './utils/backgrounds';
import { getLocalDateString, getLocalTimeString, isTaskOverdue } from './utils/dateTime';
import type {
  AppPage,
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  Reminder,
  SbiDashboardSummary,
  Task,
} from './utils/types';

const FALLBACK_SETTINGS: AppSettings = {
  userName: 'Felix',
  greetingPrefix: '',
  theme: 'dark',
  clockFormat: '24h',
  showGreetingOnStart: true,
  skipGreetingAnimation: false,
  launchAtStartup: false,
  officeDisplayMode: false,
  desktopDisplayMode: false,
  keepBehindWindows: true,
  notificationsEnabled: true,
  backgroundPreset: 'demon-slayer-wisteria',
  sbiInvoiceTaxUrl: '',
  receivingDistributionUrl: '',
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>(FALLBACK_SETTINGS);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [sbiSummary, setSbiSummary] = useState<SbiDashboardSummary | null>(null);

  const [showStartupGreeting, setShowStartupGreeting] = useState(false);
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [now, setNow] = useState<Date>(() => new Date());

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [attentionCategory, setAttentionCategory] = useState<AttentionCategory | null>(null);

  const [activeReminderAlert, setActiveReminderAlert] = useState<Reminder | null>(null);
  const [infoBanner, setInfoBanner] = useState<{
    title: string;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  const loadInitialData = useCallback(async () => {
    try {
      const [loadedSettings, loadedTasks, loadedReminders] = await Promise.all([
        storageService.getSettings(),
        storageService.getTasks(),
        storageService.getReminders(),
      ]);
      setSettings(loadedSettings);
      setTasks(loadedTasks);
      setReminders(loadedReminders);

      const sbi = await fetchSbiDashboardSummary({
        sbiInvoiceTaxUrl: loadedSettings.sbiInvoiceTaxUrl,
        receivingDistributionUrl: loadedSettings.receivingDistributionUrl,
      });
      setSbiSummary(sbi.summary);

      if (loadedSettings.showGreetingOnStart) {
        setShowStartupGreeting(true);
      }
    } catch (err) {
      console.error('Failed to load initial dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Real-time 1-second clock ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Reminder scheduler checking every 10 seconds
  useEffect(() => {
    if (loading) return;

    const checkDueReminders = async () => {
      const current = new Date();
      const currentDate = getLocalDateString(current);
      const currentTime = getLocalTimeString(current);
      const currentStamp = `${currentDate}T${currentTime}`;

      for (const rem of reminders) {
        if (rem.dismissed || rem.triggered) continue;
        const targetStamp = `${rem.date}T${rem.time}`;
        if (currentStamp >= targetStamp) {
          try {
            const updated = await storageService.updateReminder(rem.id, {
              triggered: true,
            });
            if (updated) {
              setReminders((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item)),
              );
              setActiveReminderAlert(updated);
              if (settings.notificationsEnabled) {
                const name = settings.userName.trim() || 'Felix';
                await triggerDesktopNotification(
                  `${name}, reminder`,
                  `"${updated.title}"`,
                );
              }
            }
          } catch (err) {
            console.error('Failed to mark reminder triggered:', err);
          }
        }
      }
    };

    void checkDueReminders();
    const interval = window.setInterval(() => {
      void checkDueReminders();
    }, 10000);
    return () => window.clearInterval(interval);
  }, [loading, reminders, settings.notificationsEnabled, settings.userName]);

  // Sync fullscreen change listener (when user presses Esc in browser)
  useEffect(() => {
    const onFullscreenChange = () => {
      const isFs = Boolean(document.fullscreenElement);
      setSettings((prev) =>
        prev.officeDisplayMode === isFs ? prev : { ...prev, officeDisplayMode: isFs },
      );
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleSaveSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const saved = await storageService.saveSettings(patch);
      if (typeof patch.launchAtStartup === 'boolean') {
        await storageService.setLaunchAtStartup(patch.launchAtStartup);
      }
      setSettings(saved);
      const sbi = await fetchSbiDashboardSummary({
        sbiInvoiceTaxUrl: saved.sbiInvoiceTaxUrl,
        receivingDistributionUrl: saved.receivingDistributionUrl,
      });
      setSbiSummary(sbi.summary);
    },
    [],
  );

  const handleToggleOfficeMode = useCallback(async () => {
    const target = !settings.officeDisplayMode;
    try {
      const actualFs = await storageService.setFullscreen(target);
      const saved = await storageService.saveSettings({ officeDisplayMode: actualFs });
      setSettings(saved);
    } catch {
      const saved = await storageService.saveSettings({ officeDisplayMode: target });
      setSettings(saved);
    }
  }, [settings.officeDisplayMode]);

  const handleCreateOrUpdateTask = useCallback(
    async (input: CreateTaskInput) => {
      if (editingTask) {
        const updated = await storageService.updateTask(editingTask.id, input);
        if (updated) {
          setTasks((prev) =>
            prev.map((t) => (t.id === updated.id ? updated : t)),
          );
        }
      } else {
        const created = await storageService.createTask(input);
        setTasks((prev) => [created, ...prev]);
      }
    },
    [editingTask],
  );

  const handleToggleTaskComplete = useCallback(async (task: Task) => {
    const updated = await storageService.updateTask(task.id, {
      completed: !task.completed,
    });
    if (updated) {
      setTasks((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t)),
      );
    }
  }, []);

  const handleDeleteTask = useCallback(async (task: Task) => {
    await storageService.deleteTask(task.id);
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
  }, []);

  const handleCreateReminder = useCallback(async (input: CreateReminderInput) => {
    const created = await storageService.createReminder(input);
    setReminders((prev) => [created, ...prev]);
  }, []);

  const handleUpdateReminder = useCallback(
    async (id: string, input: Partial<Reminder>) => {
      const updated = await storageService.updateReminder(id, input);
      if (updated) {
        setReminders((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r)),
        );
      }
    },
    [],
  );

  const handleDeleteReminder = useCallback(async (reminder: Reminder) => {
    await storageService.deleteReminder(reminder.id);
    setReminders((prev) => prev.filter((r) => r.id !== reminder.id));
    setActiveReminderAlert((curr) => (curr?.id === reminder.id ? null : curr));
  }, []);

  const handleDismissReminderAlert = useCallback(async (reminder: Reminder) => {
    const updated = await storageService.updateReminder(reminder.id, {
      dismissed: true,
    });
    if (updated) {
      setReminders((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      );
    }
    setActiveReminderAlert((curr) => (curr?.id === reminder.id ? null : curr));
  }, []);

  const handleSnoozeReminderAlert = useCallback(async (reminder: Reminder) => {
    const snoozed = new Date(Date.now() + 15 * 60 * 1000);
    const updated = await storageService.updateReminder(reminder.id, {
      date: getLocalDateString(snoozed),
      time: getLocalTimeString(snoozed),
      triggered: false,
      dismissed: false,
    });
    if (updated) {
      setReminders((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      );
    }
    setActiveReminderAlert(null);
  }, []);

  const handleTestNotification = useCallback(async () => {
    const name = settings.userName.trim() || 'Felix';
    const result = await triggerDesktopNotification(
      `${name}, reminder`,
      'Follow up invoice ABC.',
    );
    setInfoBanner({
      title: 'Test Notification Sent',
      message:
        result.channel === 'electron'
          ? 'Windows desktop notification dispatched via Electron Notification API.'
          : result.channel === 'web'
            ? 'Browser notification dispatched. Native Windows toast alerts activate in the Electron .exe build.'
            : 'In-app notification shown (browser notifications permission not granted).',
    });
  }, [settings.userName]);

  const handleToggleDesktopMode = useCallback(async () => {
    const next = !settings.desktopDisplayMode;
    const res = await storageService.setDesktopDisplayMode(
      next,
      settings.keepBehindWindows,
    );
    setSettings((prev) => ({
      ...prev,
      desktopDisplayMode: res.desktopDisplayMode,
      keepBehindWindows: res.keepBehindWindows,
      officeDisplayMode: res.desktopDisplayMode ? false : prev.officeDisplayMode,
    }));
    if (!storageService.isElectron()) {
      setInfoBanner({
        title: res.desktopDisplayMode
          ? 'Desktop Monitor Mode Enabled'
          : 'Standard Window Mode Enabled',
        message: res.desktopDisplayMode
          ? 'Monitor-fit layout is active. In the Electron Windows (.exe) build, the window docks borderlessly to your monitor work area without altering desktop icons or taskbar.'
          : 'Returned to standard window mode.',
      });
    }
  }, [settings.desktopDisplayMode, settings.keepBehindWindows]);

  const handleSendBehindApps = useCallback(async () => {
    const sent = await storageService.sendToBack();
    if (!sent) {
      setInfoBanner({
        title: 'Desktop Layering',
        message:
          'When running the Windows Electron (.exe) app, this sends the dashboard cleanly behind your active office windows without changing your layout.',
      });
    }
  }, []);

  const handleOpenExternal = useCallback(
    async (url: string, appName: string) => {
      const result = await storageService.openExternalApplication(url);
      if (!result.opened) {
        if (result.error === 'URL_NOT_CONFIGURED') {
          setInfoBanner({
            title: `${appName} URL Not Set`,
            message: `Add the URL for ${appName} in Settings to launch it from Quick Access.`,
            actionLabel: 'Open Settings',
            onAction: () => setActivePage('settings'),
          });
        } else {
          setInfoBanner({
            title: `Unable to Open ${appName}`,
            message: result.error ?? 'Please verify the URL in Settings.',
            actionLabel: 'Open Settings',
            onAction: () => setActivePage('settings'),
          });
        }
      }
    },
    [],
  );

  const backgroundOption = getBackgroundOption(settings.backgroundPreset);
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t, now));

  if (loading || !sbiSummary) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-semibold tracking-wide">
            FELIX OFFICE ASSISTANT
          </p>
          <p className="text-xs text-slate-400">Loading local SQLite workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100">
      {/* Demon Slayer / Selected Desktop Background Wallpaper Layer */}
      <div className="fixed inset-0 -z-20 overflow-hidden bg-slate-950">
        {backgroundOption.imageUrl && (
          <img
            src={backgroundOption.imageUrl}
            alt={backgroundOption.label}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Measured contrast scrim for 4.5:1+ WCAG readability in both Dark and Light modes */}
      <div
        className={`fixed inset-0 -z-10 transition-colors duration-300 ${
          backgroundOption.imageUrl
            ? 'bg-slate-100/75 dark:bg-slate-950/68'
            : 'bg-slate-100 dark:bg-slate-950'
        }`}
      />

      <AnimatePresence>
        {showStartupGreeting && (
          <StartupGreeting
            settings={settings}
            onComplete={() => setShowStartupGreeting(false)}
            onUpdateSettings={handleSaveSettings}
          />
        )}
      </AnimatePresence>

      <div className="relative flex min-h-screen flex-col">
        <TopHeader
          activePage={activePage}
          onNavigate={setActivePage}
          officeDisplayMode={settings.officeDisplayMode}
          onToggleOfficeMode={() => void handleToggleOfficeMode()}
        />

        <main className="mx-auto w-full max-w-[1680px] flex-1 px-6 py-6">
          {activePage === 'dashboard' && (
            <DashboardPage
              now={now}
              settings={settings}
              tasks={tasks}
              reminders={reminders}
              sbiSummary={sbiSummary}
              onNavigate={setActivePage}
              onAddTask={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              onEditTask={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
              onToggleTaskComplete={(task) => void handleToggleTaskComplete(task)}
              onDeleteTask={(task) => void handleDeleteTask(task)}
              onSelectAttention={(cat) => setAttentionCategory(cat)}
              onDismissReminder={(rem) => void handleDismissReminderAlert(rem)}
              onDeleteReminder={(rem) => void handleDeleteReminder(rem)}
              onTestNotification={() => void handleTestNotification()}
              onOpenExternal={(url, label) => void handleOpenExternal(url, label)}
              onToggleDesktopMode={() => void handleToggleDesktopMode()}
              onSendBehindApps={() => void handleSendBehindApps()}
            />
          )}

          {activePage === 'tasks' && (
            <TasksPage
              userName={settings.userName}
              tasks={tasks}
              now={now}
              onAddTask={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              onEditTask={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
              onToggleTaskComplete={(task) => void handleToggleTaskComplete(task)}
              onDeleteTask={(task) => void handleDeleteTask(task)}
            />
          )}

          {activePage === 'reminders' && (
            <RemindersPage
              reminders={reminders}
              notificationsEnabled={settings.notificationsEnabled}
              onCreateReminder={handleCreateReminder}
              onUpdateReminder={handleUpdateReminder}
              onDeleteReminder={handleDeleteReminder}
              onTestNotification={() => void handleTestNotification()}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              settings={settings}
              isElectron={storageService.isElectron()}
              onSaveSettings={handleSaveSettings}
              onToggleOfficeMode={() => void handleToggleOfficeMode()}
              onReplayStartupGreeting={() => setShowStartupGreeting(true)}
              onTestNotification={() => void handleTestNotification()}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Task Modal */}
      {taskModalOpen && (
        <TaskModal
          initialTask={editingTask}
          onClose={() => {
            setTaskModalOpen(false);
            setEditingTask(null);
          }}
          onSubmit={handleCreateOrUpdateTask}
        />
      )}

      {/* Needs Attention Detail Modal */}
      <AttentionDetailModal
        category={attentionCategory}
        overdueTasks={overdueTasks}
        sbiSummary={sbiSummary}
        sbiInvoiceTaxUrl={settings.sbiInvoiceTaxUrl}
        receivingDistributionUrl={settings.receivingDistributionUrl}
        onClose={() => setAttentionCategory(null)}
        onCompleteTask={(task) => void handleToggleTaskComplete(task)}
        onOpenExternal={(url, label) => void handleOpenExternal(url, label)}
      />

      {/* Live Reminder Toast & Info Alerts */}
      <ReminderToastBanner
        userName={settings.userName}
        activeAlert={activeReminderAlert}
        infoBanner={infoBanner}
        onDismissAlert={(rem) => void handleDismissReminderAlert(rem)}
        onSnoozeAlert={(rem) => void handleSnoozeReminderAlert(rem)}
        onCloseInfo={() => setInfoBanner(null)}
      />
    </div>
  );
}
