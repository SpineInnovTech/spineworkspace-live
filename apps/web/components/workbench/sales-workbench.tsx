"use client";

/**
 * Sales Workbench — Commercial pipeline and deal-execution surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and deal proposal review.
 *
 * ZERO-FIXTURE CANON:
 * Pipeline records and KPIs hydrate from authorized Spine projections;
 * no synthetic company names or hardcoded currencies.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const SALES_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Pipeline", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Win Rate", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Open Deals", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Sales Cycle", value: "—", subtext: "Awaiting projection" },
];

export function SalesWorkbench() {
  return (
    <EditableDomainView
      domainId="sales"
      domainLabel="Sales & Revenue"
      viewId="deals"
      viewTitle="Sales Workbench"
      viewDescription="Pipeline execution, deal velocity, and commercial proposals."
      kpis={SALES_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Deal ID", align: "left" },
        { key: "title", label: "Opportunity / Account", align: "left" },
        { key: "status", label: "Stage / Status", align: "left" },
        { key: "amount", label: "Amount", align: "left" },
        { key: "owner", label: "Owner", align: "left" },
        { key: "date", label: "Target Close", align: "left" },
      ]}
    />
  );
}

export default SalesWorkbench;
