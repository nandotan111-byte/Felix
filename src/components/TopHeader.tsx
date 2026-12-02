import { Maximize2, Minimize2 } from 'lucide-react';
import type { AppPage } from '../utils/types';
import { CompanyLogo } from './CompanyLogo';

interface TopHeaderProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  officeDisplayMode: boolean;
  onToggleOfficeMode: () => void;
}

const NAV_ITEMS: { id: AppPage; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'tasks', label: 'All Tasks' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'settings', label: 'Settings' },
];

export function TopHeader({
  activePage,
  onNavigate,
  officeDisplayMode,
  onToggleOfficeMode,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Brand Title + PT. Samudera Berlian Intan Logo */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-lg"
        >
          <CompanyLogo size="sm" />
          <span className="font-display text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            FELIX OFFICE ASSISTANT
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Office Display Mode) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleOfficeMode}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              officeDisplayMode
                ? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200'
                : 'bg-indigo-600 text-white hover:bg-indigo-500'
            }`}
          >
            {officeDisplayMode ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Exit Office Mode</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Enter Office Mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Responsive mobile nav bar */}
      <div className="flex md:hidden items-center justify-around border-t border-slate-200/70 dark:border-white/10 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
