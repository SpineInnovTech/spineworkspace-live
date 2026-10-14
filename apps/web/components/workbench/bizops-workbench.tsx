"use client";

/**
 * BizOps Workbench — Business Operations, Strategy & Process surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and operational reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const BIZOPS_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Operational Health Score", value: "96.8%", subtext: "Cross-domain SLA", trend: "up", trendValue: "+2.4%", highlight: true },
  { id: "kpi-2", label: "Active Value Streams", value: "8 streams", subtext: "Governed execution", trend: "up", trendValue: "Optimal" },
  { id: "kpi-3", label: "Open Strategic Decisions", value: "3 pending", subtext: "OODA aligned", trend: "neutral", trendValue: "Action req." },
  { id: "kpi-4", label: "Vendor Tooling Efficiency", value: "89.2%", subtext: "Zero redundant seats", trend: "up", trendValue: "+4.1%" },
];

const BIZOPS_RECORDS: OperationalRecord[] = [
  {
    id: "OPS-101",
    title: "Cross-Functional Value Stream Alignment: Customer Zero Journey",
    status: "Needs your review",
    owner: "COO / BizOps Lead",
    date: "2026-10-31",
    category: "Strategic Ops",
    priority: "critical",
    summary: "Ensuring signal-to-work flow operates seamlessly across Sales, CS, Engineering, and Finance.",
  },
  {
    id: "OPS-102",
    title: "SaaS Estate Consolidation & License Optimization Audit",
    status: "In progress",
    owner: "BizOps Analyst",
    date: "2026-11-04",
    category: "Vendor Operations",
    amount: "£24,000/yr savings",
    priority: "high",
    summary: "Deprecating isolated tools replaced by native Spine connected ecosystem capabilities.",
  },
  {
    id: "OPS-103",
    title: "Governance Policy & Data Retention Contract Review",
    status: "Approved",
    owner: "Compliance Officer",
    date: "2026-11-12",
    category: "Governance",
    priority: "high",
    summary: "Audit trails verified across all Neon department tables and D1 edge entity stores.",
  },
  {
    id: "OPS-104",
    title: "Incident Post-Mortem & Automated Root Cause Analysis Log",
    status: "Executed",
    owner: "Nirmal",
    date: "2026-10-14",
    category: "Operations Center",
    priority: "medium",
    summary: "Completed review of CI dependency caching drift with corrective lockfile rules in place.",
  },
];

export function BizOpsWorkbench() {
  return (
    <EditableDomainView
      domainId="bizops"
      domainLabel="Operations & Process"
      viewId="overview"
      viewTitle="BizOps Workbench"
      viewDescription="Cross-functional business operations, value streams, dependency tracking, vendor tooling, and execution health."
      kpis={BIZOPS_KPIS}
      initialRecords={BIZOPS_RECORDS}
      heroRecord={BIZOPS_RECORDS[0]}
    />
  );
}

export default BizOpsWorkbench;
