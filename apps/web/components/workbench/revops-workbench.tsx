"use client";

/**
 * RevOps Workbench — L1 Revenue Operations surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and quota/forecast reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const REVOPS_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Quota Attainment", value: "92.4%", subtext: "Target: 90%", trend: "up", trendValue: "+3.2%", highlight: true },
  { id: "kpi-2", label: "Forecast Accuracy", value: "96.1%", subtext: "Variance: ±3.9%", trend: "up", trendValue: "High" },
  { id: "kpi-3", label: "Commission Payouts", value: "£42,500", subtext: "Q3 reconciliation", trend: "neutral", trendValue: "In Review" },
  { id: "kpi-4", label: "Capacity Plan", value: "14 reps", subtext: "88% utilized", trend: "up", trendValue: "Balanced" },
];

const REVOPS_RECORDS: OperationalRecord[] = [
  {
    id: "REV-401",
    title: "Q4 Commercial Quota Rebalance & Segment Adjustment",
    status: "Needs your review",
    owner: "RevOps Director",
    date: "2026-10-31",
    category: "Quota Planning",
    amount: "£1,200,000",
    priority: "critical",
    summary: "Reallocation of enterprise AE quotas following European market entry.",
  },
  {
    id: "REV-402",
    title: "Territory Assignment Matrix Update",
    status: "In progress",
    owner: "Sarah J.",
    date: "2026-11-05",
    category: "Territory",
    priority: "high",
    summary: "Re-distributing enterprise account tiers across EMEA and APAC.",
  },
  {
    id: "REV-403",
    title: "Sales Compensation Plan Verification",
    status: "Approved",
    owner: "Finance & RevOps",
    date: "2026-11-15",
    category: "Commissions",
    amount: "£42,500",
    priority: "high",
    summary: "Signed off accelerated payout structure for Customer Zero adoption.",
  },
  {
    id: "REV-404",
    title: "Pipeline Velocity Analysis & Attribution Fix",
    status: "Executed",
    owner: "RevOps Analyst",
    date: "2026-10-14",
    category: "Pipeline Intelligence",
    priority: "medium",
    summary: "Multi-touch attribution models mapped into Spine event stream.",
  },
];

export function RevOpsWorkbench() {
  return (
    <EditableDomainView
      domainId="revops"
      domainLabel="Revenue Operations"
      viewId="overview"
      viewTitle="RevOps Workbench"
      viewDescription="Cross-functional revenue process, quota management, forecasts, and compensation operations."
      kpis={REVOPS_KPIS}
      initialRecords={REVOPS_RECORDS}
      heroRecord={REVOPS_RECORDS[0]}
    />
  );
}

export default RevOpsWorkbench;
