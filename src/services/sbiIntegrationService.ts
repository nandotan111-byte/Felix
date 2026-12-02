import type { SbiDashboardSummary } from '../utils/types';

/**
 * SBI Integration Service Layer
 * --------------------------------------------------------------------------
 * FUTURE API INTEGRATION POINT:
 * Replace `fetchDemoSbiSummary()` with real authenticated `fetch()` calls to:
 *   1. `settings.sbiInvoiceTaxUrl` (SBI Invoice & Tax Desk API)
 *   2. `settings.receivingDistributionUrl` (Receiving Invoice & Distribution System API)
 *
 * IMPORTANT: Never store API keys or credentials in frontend localStorage.
 * Route authenticated requests through Electron main process IPC or backend `/api/*`.
 */

export interface SbiIntegrationConfig {
  sbiInvoiceTaxUrl: string;
  receivingDistributionUrl: string;
}

const DEMO_SBI_SUMMARY: SbiDashboardSummary = {
  isDemoData: true,
  sourceLabel: 'DEMO DATA',
  pendingInvoicesCount: 5,
  pendingTaxDocsCount: 2,
  waitingApprovalsCount: 1,
  assignedInvoicesCount: 4,
  overdueSbiItemsCount: 1,
  pendingInvoices: [
    {
      id: 'inv-demo-1',
      invoiceNumber: 'INV-SBI-2026-0814',
      vendor: 'PT Nusantara Logistik',
      amountLabel: 'IDR 24,500,000',
      dueDate: '2026-12-01',
      status: 'Overdue',
      assignedTo: 'Felix',
    },
    {
      id: 'inv-demo-2',
      invoiceNumber: 'INV-SBI-2026-0821',
      vendor: 'CV Mandiri Teknik',
      amountLabel: 'IDR 8,750,000',
      dueDate: '2026-12-03',
      status: 'Pending Review',
      assignedTo: 'Felix',
    },
    {
      id: 'inv-demo-3',
      invoiceNumber: 'INV-SBI-2026-0825',
      vendor: 'PT Samudera Jaya Abadi',
      amountLabel: 'IDR 41,200,000',
      dueDate: '2026-12-04',
      status: 'Waiting Approval',
      assignedTo: 'Felix',
    },
    {
      id: 'inv-demo-4',
      invoiceNumber: 'INV-SBI-2026-0829',
      vendor: 'PT Mitra Pelayaran',
      amountLabel: 'IDR 15,900,000',
      dueDate: '2026-12-05',
      status: 'Assigned',
      assignedTo: 'Felix',
    },
    {
      id: 'inv-demo-5',
      invoiceNumber: 'INV-SBI-2026-0833',
      vendor: 'UD Karya Prima',
      amountLabel: 'IDR 5,400,000',
      dueDate: '2026-12-06',
      status: 'Pending Review',
      assignedTo: 'Felix',
    },
  ],
  pendingTaxDocuments: [
    {
      id: 'tax-demo-1',
      documentCode: 'FP-010.004-26.88412019',
      counterparty: 'PT Nusantara Logistik',
      period: 'Nov 2026',
      taxStatus: 'Pending Verification',
    },
    {
      id: 'tax-demo-2',
      documentCode: 'FP-010.004-26.88412044',
      counterparty: 'CV Mandiri Teknik',
      period: 'Nov 2026',
      taxStatus: 'Revision Needed',
    },
  ],
  distributionItems: [
    {
      id: 'dist-demo-1',
      batchCode: 'DIST-2026-1201-A',
      department: 'Finance & Accounting',
      documentCount: 4,
      distributionStatus: 'Awaiting Receipt',
    },
    {
      id: 'dist-demo-2',
      batchCode: 'DIST-2026-1201-B',
      department: 'Operations & Shipping',
      documentCount: 3,
      distributionStatus: 'In Transit',
    },
    {
      id: 'dist-demo-3',
      batchCode: 'DIST-2026-1130-C',
      department: 'Tax & Compliance',
      documentCount: 6,
      distributionStatus: 'Distributed',
    },
  ],
  waitingApprovals: [
    {
      id: 'app-demo-1',
      reference: 'APR-SBI-2026-019',
      subject: 'Invoice batch payment authorization (PT Samudera Jaya Abadi)',
      requestedBy: 'Receiving Desk',
      status: 'Waiting Approval',
    },
  ],
};

export async function fetchSbiDashboardSummary(
  config: SbiIntegrationConfig,
): Promise<{
  summary: SbiDashboardSummary;
  configuredEndpoints: {
    invoiceTaxConfigured: boolean;
    receivingDistributionConfigured: boolean;
  };
}> {
  // Future live integration hook:
  // If config.sbiInvoiceTaxUrl / config.receivingDistributionUrl expose API endpoints,
  // swap this demo response with verified backend/IPC requests.
  return {
    summary: DEMO_SBI_SUMMARY,
    configuredEndpoints: {
      invoiceTaxConfigured: Boolean(config.sbiInvoiceTaxUrl.trim()),
      receivingDistributionConfigured: Boolean(config.receivingDistributionUrl.trim()),
    },
  };
}
