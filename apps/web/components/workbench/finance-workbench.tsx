"use client";

/**
 * Finance Workbench — Finance & Commercial Treasury surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and billing/invoice approvals.
 *
 * ZERO-FIXTURE CANON:
 * Cash balances, inflows, and invoice records hydrate from authorized Spine projections;
 * no synthetic bank accounts or hardcoded currencies.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const FINANCE_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Cash Balance", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Monthly Inflows", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Monthly Outflows", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Invoices Pending", value: "—", subtext: "Awaiting projection" },
];

export function FinanceWorkbench() {
  return (
    <EditableDomainView
      domainId="finance"
      domainLabel="Finance & Billing"
      viewId="overview"
      viewTitle="Finance Workbench"
      viewDescription="Corporate treasury, account billing, invoice approvals, runway forecasting, and commercial financial context."
      kpis={FINANCE_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Record ID", align: "left" },
        { key: "title", label: "Description / Account", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "amount", label: "Amount", align: "left" },
        { key: "owner", label: "Owner", align: "left" },
        { key: "date", label: "Due Date", align: "left" },
      ]}
    />
  );
}

export default FinanceWorkbench;
