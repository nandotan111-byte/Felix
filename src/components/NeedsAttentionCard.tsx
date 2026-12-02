import { AlertTriangle, ChevronRight, FileText, Inbox, ShieldAlert } from 'lucide-react';
import type { SbiDashboardSummary, Task } from '../utils/types';

export type AttentionCategory =
  | 'overdue-tasks'
  | 'pending-invoices'
  | 'pending-tax'
  | 'waiting-approvals';

interface NeedsAttentionCardProps {
  userName: string;
  overdueTasks: Task[];
  sbiSummary: SbiDashboardSummary;
  onSelectCategory: (category: AttentionCategory) => void;
}

export function NeedsAttentionCard({
  userName,
  overdueTasks,
  sbiSummary,
  onSelectCategory,
}: NeedsAttentionCardProps) {
  const cleanName = userName.trim() || 'Felix';

  const items: {
    id: AttentionCategory;
    count: number;
    label: string;
    detailHint: string;
    severityText: string;
    isDemo: boolean;
    icon: typeof AlertTriangle;
  }[] = [
    {
      id: 'overdue-tasks',
      count: overdueTasks.length,
      label: overdueTasks.length === 1 ? 'overdue task' : 'overdue tasks',
      detailHint:
        overdueTasks.length > 0
          ? 'Live from your task list'
          : 'All tasks on schedule',
      severityText:
        overdueTasks.length > 0
          ? 'text-red-600 dark:text-red-400'
          : 'text-emerald-600 dark:text-emerald-400',
      isDemo: false,
      icon: AlertTriangle,
    },
    {
      id: 'pending-invoices',
      count: sbiSummary.pendingInvoicesCount,
      label: 'invoices pending',
      detailHint: 'SBI Invoice & Tax Desk',
      severityText: 'text-amber-600 dark:text-amber-400',
      isDemo: true,
      icon: Inbox,
    },
    {
      id: 'pending-tax',
      count: sbiSummary.pendingTaxDocsCount,
      label: 'tax documents pending',
      detailHint: 'e-Faktur & verification queue',
      severityText: 'text-amber-600 dark:text-amber-400',
      isDemo: true,
      icon: FileText,
    },
    {
      id: 'waiting-approvals',
      count: sbiSummary.waitingApprovalsCount,
      label: 'approval waiting',
      detailHint: 'Receiving & Distribution Desk',
      severityText: 'text-red-600 dark:text-red-400',
      isDemo: true,
      icon: ShieldAlert,
    },
  ];

  return (
    <section
      aria-label="Needs Attention"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {cleanName}, You Need to Check This
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Click any item to inspect details · SBI metrics marked as DEMO DATA
          </p>
        </div>
      </div>

      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/10">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              className="w-full flex items-center justify-between gap-4 py-3 px-2 -mx-2 rounded-lg text-left hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className={`h-4 w-4 shrink-0 ${item.severityText}`} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className={`font-mono text-sm font-bold tabular-nums ${item.severityText}`}>
                      {item.count}
                    </span>
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.detailHint}
                    {item.isDemo && (
                      <>
                        {' · '}
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          DEMO DATA
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white transition-colors" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
