import { ExternalLink, FileCheck2, Inbox, Receipt, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import type { AppSettings, SbiDashboardSummary } from '../utils/types';

interface SbiIntegrationCardProps {
  settings: AppSettings;
  summary: SbiDashboardSummary;
  tasksTodayCount: number;
  overdueTasksCount: number;
  onOpenExternal: (url: string, label: string) => void;
  onOpenSettings: () => void;
}

type SbiTab = 'invoices' | 'tax' | 'distribution';

export function SbiIntegrationCard({
  settings,
  summary,
  tasksTodayCount,
  overdueTasksCount,
  onOpenExternal,
  onOpenSettings,
}: SbiIntegrationCardProps) {
  const [activeTab, setActiveTab] = useState<SbiTab>('invoices');
  const cleanName = settings.userName.trim() || 'Felix';

  return (
    <section
      aria-label="SBI Applications Overview"
      className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/88 dark:bg-slate-950/78 p-6 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {cleanName}, You Have:
            </h2>
            <span className="text-[11px] font-semibold tracking-wide text-amber-700 dark:text-amber-300">
              · {summary.sourceLabel}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Integration preview for SBI Invoice &amp; Tax Desk and Receiving Invoice &amp; Distribution System
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Configure App URLs
        </button>
      </div>

      {/* 4-column summary strip */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-slate-200/80 dark:border-white/10 py-4">
        <div className="flex items-center gap-2.5">
          <Inbox className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <div>
            <p className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {summary.pendingInvoicesCount} invoices waiting
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              DEMO DATA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Receipt className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {summary.pendingTaxDocsCount} tax docs pending
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              DEMO DATA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {tasksTodayCount} tasks today
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Live SQLite
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <p className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {overdueTasksCount + summary.overdueSbiItemsCount} overdue items
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Tasks + SBI Demo
            </p>
          </div>
        </div>
      </div>

      {/* Tabbed Inspection Table */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900/90 p-1">
          {(
            [
              { id: 'invoices', label: 'Invoices & Status' },
              { id: 'tax', label: 'Tax Documents' },
              { id: 'distribution', label: 'Distribution Status' },
            ] as { id: SbiTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onOpenExternal(settings.sbiInvoiceTaxUrl, 'SBI Invoice & Tax Desk')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span>SBI Tax Desk</span>
            <ExternalLink className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenExternal(
                settings.receivingDistributionUrl,
                'Receiving Invoice & Distribution System',
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span>Receiving Desk</span>
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        {activeTab === 'invoices' && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-semibold">Invoice</th>
                <th className="py-2 pr-4 font-semibold">Vendor</th>
                <th className="py-2 pr-4 font-semibold">Due</th>
                <th className="py-2 pr-4 font-semibold text-right">Amount</th>
                <th className="py-2 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
              {summary.pendingInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-4 font-mono font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                    {inv.vendor}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {inv.dueDate}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-right text-slate-900 dark:text-slate-200 tabular-nums whitespace-nowrap">
                    {inv.amountLabel}
                  </td>
                  <td
                    className={`py-2.5 text-right font-semibold whitespace-nowrap ${
                      inv.status === 'Overdue'
                        ? 'text-red-600 dark:text-red-400'
                        : inv.status === 'Waiting Approval'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    {inv.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'tax' && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-semibold">Faktur / Tax Code</th>
                <th className="py-2 pr-4 font-semibold">Counterparty</th>
                <th className="py-2 pr-4 font-semibold">Period</th>
                <th className="py-2 font-semibold text-right">Tax Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
              {summary.pendingTaxDocuments.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-4 font-mono font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {doc.documentCode}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                    {doc.counterparty}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {doc.period}
                  </td>
                  <td className="py-2.5 text-right font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                    {doc.taxStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'distribution' && (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-semibold">Batch Code</th>
                <th className="py-2 pr-4 font-semibold">Department</th>
                <th className="py-2 pr-4 font-semibold text-right">Documents</th>
                <th className="py-2 font-semibold text-right">Distribution Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
              {summary.distributionItems.map((dist) => (
                <tr key={dist.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-4 font-mono font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {dist.batchCode}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                    {dist.department}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-right text-slate-900 dark:text-slate-200 tabular-nums">
                    {dist.documentCount}
                  </td>
                  <td
                    className={`py-2.5 text-right font-semibold whitespace-nowrap ${
                      dist.distributionStatus === 'Distributed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {dist.distributionStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
