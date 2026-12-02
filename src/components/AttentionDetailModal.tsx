import { Check, ExternalLink, X } from 'lucide-react';
import { formatDeadlineLabel } from '../utils/dateTime';
import type { SbiDashboardSummary, Task } from '../utils/types';
import type { AttentionCategory } from './NeedsAttentionCard';

interface AttentionDetailModalProps {
  category: AttentionCategory | null;
  overdueTasks: Task[];
  sbiSummary: SbiDashboardSummary;
  sbiInvoiceTaxUrl: string;
  receivingDistributionUrl: string;
  onClose: () => void;
  onCompleteTask: (task: Task) => void;
  onOpenExternal: (url: string, label: string) => void;
}

const TITLES: Record<AttentionCategory, string> = {
  'overdue-tasks': 'Overdue Tasks',
  'pending-invoices': 'Pending Invoices (DEMO DATA)',
  'pending-tax': 'Pending Tax Documents (DEMO DATA)',
  'waiting-approvals': 'Waiting Approvals (DEMO DATA)',
};

export function AttentionDetailModal({
  category,
  overdueTasks,
  sbiSummary,
  sbiInvoiceTaxUrl,
  receivingDistributionUrl,
  onClose,
  onCompleteTask,
  onOpenExternal,
}: AttentionDetailModalProps) {
  if (!category) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attention-detail-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-900 p-6 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h3
              id="attention-detail-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-white"
            >
              {TITLES[category]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {category === 'overdue-tasks'
                ? 'Live tasks from local SQLite database past their deadline'
                : 'Preview placeholder records until SBI API integration is connected'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto flex-1 divide-y divide-slate-200 dark:divide-white/10">
          {category === 'overdue-tasks' && (
            <>
              {overdueTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No overdue tasks right now. Everything is on track.
                </p>
              ) : (
                overdueTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {task.title}
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-400 font-mono mt-0.5 tabular-nums">
                        Deadline: {formatDeadlineLabel(task.deadline)} · OVERDUE
                      </p>
                      {task.notes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {task.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onCompleteTask(task)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors shrink-0 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Complete</span>
                    </button>
                  </div>
                ))
              )}
            </>
          )}

          {category === 'pending-invoices' &&
            sbiSummary.pendingInvoices.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white font-mono">
                    {inv.invoiceNumber}
                    <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                      {' · '}
                      {inv.vendor}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {inv.amountLabel} · Due {inv.dueDate} · Assigned to {inv.assignedTo}
                  </p>
                </div>
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {inv.status}
                </span>
              </div>
            ))}

          {category === 'pending-tax' &&
            sbiSummary.pendingTaxDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white font-mono">
                    {doc.documentCode}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {doc.counterparty} · Tax Period {doc.period}
                  </p>
                </div>
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {doc.taxStatus}
                </span>
              </div>
            ))}

          {category === 'waiting-approvals' &&
            sbiSummary.waitingApprovals.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {item.subject}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                    {item.reference} · Requested by {item.requestedBy}
                  </p>
                </div>
                <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                  {item.status}
                </span>
              </div>
            ))}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          {category === 'pending-invoices' || category === 'pending-tax' ? (
            <button
              type="button"
              onClick={() =>
                onOpenExternal(sbiInvoiceTaxUrl, 'SBI Invoice & Tax Desk')
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <span>Open SBI Invoice & Tax Desk</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          ) : category === 'waiting-approvals' ? (
            <button
              type="button"
              onClick={() =>
                onOpenExternal(
                  receivingDistributionUrl,
                  'Receiving Invoice & Distribution System',
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <span>Open Receiving & Distribution System</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 dark:border-white/15 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
