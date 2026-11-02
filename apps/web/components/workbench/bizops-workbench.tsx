"use client";

/**
 * BizOps Workbench — Business Operations, Strategy & Process surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and operational reviews.
 *
 * ZERO-FIXTURE CANON:
 * Health scores, value streams, and operational decisions hydrate from authorized Spine projections;
 * no synthetic projects or hardcoded amounts.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const BIZOPS_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Operational Health Score", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Active Value Streams", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Open Strategic Decisions", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Vendor Tooling Efficiency", value: "—", subtext: "Awaiting projection" },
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
      initialRecords={[]}
      columns={[
        { key: "id", label: "Initiative ID", align: "left" },
        { key: "title", label: "Initiative / Decision", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Stream", align: "left" },
        { key: "owner", label: "Owner", align: "left" },
        { key: "date", label: "Target Date", align: "left" },
      ]}
    />
  );
}

export default BizOpsWorkbench;
