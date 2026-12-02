import { CheckCircle2, Play, Save } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { CompanyLogo } from '../components/CompanyLogo';
import { BACKGROUND_OPTIONS } from '../utils/backgrounds';
import type { AppSettings, BackgroundPreset, ClockFormat, ThemeMode } from '../utils/types';
import { validateExternalAppUrl } from '../utils/urlValidator';

interface SettingsPageProps {
  settings: AppSettings;
  isElectron: boolean;
  onSaveSettings: (patch: Partial<AppSettings>) => Promise<void>;
  onToggleOfficeMode: () => void;
  onReplayStartupGreeting: () => void;
  onTestNotification: () => void;
}

export function SettingsPage({
  settings,
  isElectron,
  onSaveSettings,
  onToggleOfficeMode,
  onReplayStartupGreeting,
  onTestNotification,
}: SettingsPageProps) {
  const [userName, setUserName] = useState(settings.userName);
  const [greetingPrefix, setGreetingPrefix] = useState(settings.greetingPrefix);
  const [theme, setTheme] = useState<ThemeMode>(settings.theme);
  const [clockFormat, setClockFormat] = useState<ClockFormat>(settings.clockFormat);
  const [showGreetingOnStart, setShowGreetingOnStart] = useState(
    settings.showGreetingOnStart,
  );
  const [skipGreetingAnimation, setSkipGreetingAnimation] = useState(
    settings.skipGreetingAnimation,
  );
  const [launchAtStartup, setLaunchAtStartup] = useState(settings.launchAtStartup);
  const [desktopDisplayMode, setDesktopDisplayMode] = useState(
    settings.desktopDisplayMode,
  );
  const [keepBehindWindows, setKeepBehindWindows] = useState(
    settings.keepBehindWindows,
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    settings.notificationsEnabled,
  );
  const [backgroundPreset, setBackgroundPreset] = useState<BackgroundPreset>(
    settings.backgroundPreset,
  );
  const [sbiInvoiceTaxUrl, setSbiInvoiceTaxUrl] = useState(
    settings.sbiInvoiceTaxUrl,
  );
  const [receivingDistributionUrl, setReceivingDistributionUrl] = useState(
    settings.receivingDistributionUrl,
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setUserName(settings.userName);
    setGreetingPrefix(settings.greetingPrefix);
    setTheme(settings.theme);
    setClockFormat(settings.clockFormat);
    setShowGreetingOnStart(settings.showGreetingOnStart);
    setSkipGreetingAnimation(settings.skipGreetingAnimation);
    setLaunchAtStartup(settings.launchAtStartup);
    setDesktopDisplayMode(settings.desktopDisplayMode);
    setKeepBehindWindows(settings.keepBehindWindows);
    setNotificationsEnabled(settings.notificationsEnabled);
    setBackgroundPreset(settings.backgroundPreset);
    setSbiInvoiceTaxUrl(settings.sbiInvoiceTaxUrl);
    setReceivingDistributionUrl(settings.receivingDistributionUrl);
  }, [settings]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSavedNotice(false);

    const taxUrlCheck = validateExternalAppUrl(sbiInvoiceTaxUrl);
    if (!taxUrlCheck.valid) {
      setError(`SBI Invoice & Tax Desk URL: ${taxUrlCheck.error}`);
      return;
    }

    const recUrlCheck = validateExternalAppUrl(receivingDistributionUrl);
    if (!recUrlCheck.valid) {
      setError(`Receiving Invoice & Distribution URL: ${recUrlCheck.error}`);
      return;
    }

    setSaving(true);
    try {
      await onSaveSettings({
        userName: userName.trim() || 'Felix',
        greetingPrefix: greetingPrefix.trim(),
        theme,
        clockFormat,
        showGreetingOnStart,
        skipGreetingAnimation,
        launchAtStartup,
        desktopDisplayMode,
        keepBehindWindows,
        notificationsEnabled,
        backgroundPreset,
        sbiInvoiceTaxUrl: taxUrlCheck.normalized,
        receivingDistributionUrl: recUrlCheck.normalized,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl mx-auto">
      {/* Settings Header */}
      <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CompanyLogo size="md" />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Dashboard Settings
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Preferences are stored locally in SQLite · No passwords or API secrets saved on client
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Settings saved</span>
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile & Greeting */}
        <section className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Profile &amp; Greeting
          </h2>

          <div>
            <label
              htmlFor="set-username"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Display Name (Default: Felix)
            </label>
            <input
              id="set-username"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Felix"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-greeting-prefix"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Custom Greeting Override (Optional)
            </label>
            <input
              id="set-greeting-prefix"
              type="text"
              value={greetingPrefix}
              onChange={(e) => setGreetingPrefix(e.target.value)}
              placeholder="Leave blank for automatic Morning / Afternoon / Evening"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={showGreetingOnStart}
                onChange={(e) => setShowGreetingOnStart(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Show greeting when Windows starts</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={skipGreetingAnimation}
                onChange={(e) => setSkipGreetingAnimation(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Skip greeting animation</span>
            </label>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onReplayStartupGreeting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-white/15 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Preview Startup Greeting</span>
            </button>
          </div>
        </section>

        {/* Appearance & Clock */}
        <section className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Appearance &amp; Display
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-theme"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Theme Mode
              </label>
              <select
                id="set-theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value as ThemeMode)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="set-clock"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Clock Format
              </label>
              <select
                id="set-clock"
                value={clockFormat}
                onChange={(e) => setClockFormat(e.target.value as ClockFormat)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="24h">24-Hour (08:15:32)</option>
                <option value="12h">12-Hour (08:15:32 AM)</option>
              </select>
            </div>
          </div>

          <div className="pt-1">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Background Wallpaper
            </p>
            <div className="space-y-2">
              {BACKGROUND_OPTIONS.map((bg) => (
                <label
                  key={bg.id}
                  className={`flex items-center gap-3 rounded-lg border p-2.5 cursor-pointer transition-colors ${
                    backgroundPreset === bg.id
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15'
                      : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <input
                    type="radio"
                    name="backgroundPreset"
                    value={bg.id}
                    checked={backgroundPreset === bg.id}
                    onChange={() => setBackgroundPreset(bg.id)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                  />
                  {bg.imageUrl ? (
                    <img
                      src={bg.imageUrl}
                      alt={bg.label}
                      referrerPolicy="no-referrer"
                      className="h-10 w-16 rounded object-cover shrink-0 border border-white/10"
                    />
                  ) : (
                    <div className="h-10 w-16 rounded bg-slate-900 border border-white/10 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {bg.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {bg.subtitle}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Windows Desktop & Notifications */}
        <section className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Windows Desktop &amp; Notifications
          </h2>

          <label className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={launchAtStartup}
              onChange={(e) => setLaunchAtStartup(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Launch FELIX OFFICE ASSISTANT when Windows starts
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isElectron
                  ? 'Connected to Windows Login Item settings (no admin permissions required).'
                  : 'Preference saved to SQLite; automatically registers with Windows Login Items in the Electron desktop build.'}
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={desktopDisplayMode}
              onChange={(e) => setDesktopDisplayMode(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Desktop Monitor Display Mode (Borderless Work-Area Fit)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Fits cleanly onto your monitor work area without hiding the taskbar or changing your existing desktop icon and window arrangement.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={keepBehindWindows}
              onChange={(e) => setKeepBehindWindows(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Keep behind active work windows (System Tray background mode)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Lets active office apps stay on top while keeping the dashboard accessible from your monitor backdrop and Windows System Tray.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Enable Reminder Notifications
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Display Windows toast notifications when scheduled reminders arrive.
              </p>
            </div>
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onToggleOfficeMode}
              className="rounded-lg border border-slate-300 dark:border-white/15 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {settings.officeDisplayMode ? 'Exit Office Display Mode' : 'Enter Office Display Mode'}
            </button>

            <button
              type="button"
              onClick={onTestNotification}
              className="rounded-lg border border-slate-300 dark:border-white/15 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Send Test Notification
            </button>
          </div>
        </section>

        {/* SBI Application URLs */}
        <section className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            SBI Application URLs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter your company&apos;s real intranet or web URLs for Quick Access buttons. Leave blank if not configured yet.
          </p>

          <div>
            <label
              htmlFor="set-sbi-tax-url"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              SBI Invoice &amp; Tax Desk URL
            </label>
            <input
              id="set-sbi-tax-url"
              type="url"
              value={sbiInvoiceTaxUrl}
              onChange={(e) => setSbiInvoiceTaxUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-receiving-url"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Receiving Invoice &amp; Distribution System URL
            </label>
            <input
              id="set-receiving-url"
              type="url"
              value={receivingDistributionUrl}
              onChange={(e) => setReceivingDistributionUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </section>
      </div>
    </form>
  );
}
