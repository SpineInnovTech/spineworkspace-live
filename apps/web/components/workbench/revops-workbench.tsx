"use client";

/**
 * RevOps Workbench — L1 Revenue Operations surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and quota/forecast reviews.
 *
 * ZERO-FIXTURE CANON:
 * Quota attainments, forecasts, and commissions hydrate from authorized Spine projections;
 * no synthetic targets or hardcoded figures.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const REVOPS_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Quota Attainment", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Forecast Accuracy", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Commission Payouts", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Capacity Plan", value: "—", subtext: "Awaiting projection" },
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
      initialRecords={[]}
      columns={[
        { key: "id", label: "Plan ID", align: "left" },
        { key: "title", label: "Operation / Plan", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Category", align: "left" },
        { key: "owner", label: "Owner", align: "left" },
        { key: "date", label: "Date", align: "left" },
      ]}
    />
  );
}

export default RevOpsWorkbench;
