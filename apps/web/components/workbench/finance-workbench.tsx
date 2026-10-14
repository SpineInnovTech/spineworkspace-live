"use client";

/**
 * Finance Workbench — Finance & Commercial Treasury surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and billing/invoice approvals.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const FINANCE_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Cash Balance", value: "£412,800", subtext: "3 bank accounts", trend: "up", trendValue: "+5.1%", highlight: true },
  { id: "kpi-2", label: "Monthly Inflows", value: "£94,200", subtext: "Receivables", trend: "up", trendValue: "+12%" },
  { id: "kpi-3", label: "Monthly Outflows", value: "£36,400", subtext: "Runway: 32 mo", trend: "neutral", trendValue: "Stable" },
  { id: "kpi-4", label: "Invoices Pending", value: "4 approvals", subtext: "Total: £28,500", trend: "neutral", trendValue: "Action req." },
];

const FINANCE_RECORDS: OperationalRecord[] = [
  {
    id: "FIN-201",
    title: "Quarterly Cloud Infrastructure Reservation & Settlement",
    status: "Needs your review",
    owner: "Finance Director",
    date: "2026-10-31",
    category: "Vendor Expense",
    amount: "£18,200",
    priority: "critical",
    summary: "Cloudflare Workers Enterprise allocation and Neon Lakebase Postgres capacity billing.",
  },
  {
    id: "FIN-202",
    title: "Customer Zero Annual Enterprise Invoice Dispatch",
    status: "In progress",
    owner: "Billing Ops",
    date: "2026-11-04",
    category: "Client Receivables",
    amount: "£48,000",
    priority: "high",
    summary: "Annual recurring license for shared self-organizing workspace runtime.",
  },
  {
    id: "FIN-203",
    title: "R&D Tax Credit Compliance Filing Audit",
    status: "Approved",
    owner: "External Tax Advisor",
    date: "2026-11-15",
    category: "Compliance",
    amount: "£34,000 credit",
    priority: "high",
    summary: "Submitted evidence package covering algorithmic context assembly and local-first synchronization.",
  },
  {
    id: "FIN-204",
    title: "Monthly Payroll Settlement Oct 2026",
    status: "Executed",
    owner: "Payroll Lead",
    date: "2026-10-28",
    category: "Payroll",
    amount: "£28,500",
    priority: "medium",
    summary: "All engineering and GTM payrolls processed through automated banking reconciliation.",
  },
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
      initialRecords={FINANCE_RECORDS}
      heroRecord={FINANCE_RECORDS[0]}
    />
  );
}

export default FinanceWorkbench;
