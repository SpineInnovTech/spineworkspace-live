"use client";

/**
 * Marketing Workbench — Marketing, Content & Demand Generation surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and campaign proposals.
 *
 * ZERO-FIXTURE CANON:
 * MQL counts, pipeline generated, and campaign records hydrate from authorized Spine projections;
 * no synthetic campaign names or hardcoded budgets.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const MARKETING_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Monthly Qualified Leads", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Pipeline Generated", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Active Campaigns", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Conversion Rate", value: "—", subtext: "Awaiting projection" },
];

export function MarketingWorkbench() {
  return (
    <EditableDomainView
      domainId="marketing"
      domainLabel="Marketing & Demand"
      viewId="overview"
      viewTitle="Marketing Workbench"
      viewDescription="Demand generation, content marketing, campaign performance, conversion analytics, and account engagement."
      kpis={MARKETING_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Campaign ID", align: "left" },
        { key: "title", label: "Campaign / Initiative", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Channel / Type", align: "left" },
        { key: "owner", label: "Lead", align: "left" },
        { key: "date", label: "Launch Date", align: "left" },
      ]}
    />
  );
}

export default MarketingWorkbench;
