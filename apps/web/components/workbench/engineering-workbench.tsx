"use client";

/**
 * Engineering Workbench — Technical Delivery, Incident Management & Quality surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and sprint/release reviews.
 *
 * ZERO-FIXTURE CANON:
 * Build success rates, deployments, and sprint records hydrate from authorized Spine projections;
 * no synthetic task names or hardcoded metrics.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const ENG_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "CI Build Success Rate", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Deployment Frequency", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Mean Time to Resolve", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Open Technical Debt", value: "—", subtext: "Awaiting projection" },
];

export function EngineeringWorkbench() {
  return (
    <EditableDomainView
      domainId="product-engineering"
      domainLabel="Engineering & Delivery"
      viewId="overview"
      viewTitle="Engineering Workbench"
      viewDescription="Technical delivery, sprint execution, incidents, code quality, and deployment verifications."
      kpis={ENG_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Task / Issue ID", align: "left" },
        { key: "title", label: "Title / Deliverable", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Area", align: "left" },
        { key: "owner", label: "Assignee", align: "left" },
        { key: "date", label: "Target / Sprint", align: "left" },
      ]}
    />
  );
}

export default EngineeringWorkbench;
