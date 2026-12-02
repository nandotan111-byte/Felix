import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { getTimeBasedGreeting } from '../utils/greetingLogic';
import type { AppSettings } from '../utils/types';
import { CompanyLogo } from './CompanyLogo';

interface StartupGreetingProps {
  settings: AppSettings;
  onComplete: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => Promise<void>;
}

export function StartupGreeting({
  settings,
  onComplete,
  onUpdateSettings,
}: StartupGreetingProps) {
  const [step, setStep] = useState(settings.skipGreetingAnimation ? 4 : 0);
  const greeting = getTimeBasedGreeting(settings.userName, settings.greetingPrefix);

  useEffect(() => {
    if (settings.skipGreetingAnimation) {
      setStep(4);
      const quickTimer = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(quickTimer);
    }

    const t1 = window.setTimeout(() => setStep(1), 450);
    const t2 = window.setTimeout(() => setStep(2), 1150);
    const t3 = window.setTimeout(() => setStep(3), 1850);
    const t4 = window.setTimeout(() => setStep(4), 2450);
    const tDone = window.setTimeout(onComplete, 4200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(tDone);
    };
  }, [settings.skipGreetingAnimation, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
    >
      <div className="max-w-2xl w-full rounded-2xl border border-white/15 bg-slate-950/80 p-10 md:p-14 backdrop-blur-xl shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center gap-4"
        >
          <CompanyLogo size="lg" />
          <p className="font-display text-sm font-semibold tracking-[0.2em] text-indigo-300 uppercase">
            FELIX OFFICE ASSISTANT
          </p>
        </motion.div>

        <div className="mt-8 min-h-[150px] flex flex-col items-center justify-center gap-3">
          {step >= 1 && (
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white text-balance"
            >
              {greeting.salutation} {greeting.emoji}
            </motion.h1>
          )}

          {step >= 2 && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-lg md:text-xl font-medium text-slate-200"
            >
              Welcome back.
            </motion.p>
          )}

          {step >= 3 && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-base text-slate-300"
            >
              Let&apos;s get things done today.
            </motion.p>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-left text-xs text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.showGreetingOnStart}
                onChange={(e) =>
                  void onUpdateSettings({ showGreetingOnStart: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
              />
              <span>Show greeting when Windows starts</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.skipGreetingAnimation}
                onChange={(e) =>
                  void onUpdateSettings({ skipGreetingAnimation: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
              />
              <span>Skip greeting animation</span>
            </label>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
