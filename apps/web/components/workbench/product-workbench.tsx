"use client";

/**
 * Product Workbench — Product Strategy, Roadmap & Adoption surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and feature reviews.
 *
 * ZERO-FIXTURE CANON:
 * Feature adoption, velocity, and roadmap records hydrate from authorized Spine projections;
 * no synthetic features or hardcoded metrics.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const PRODUCT_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Feature Adoption", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Roadmap Velocity", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Feedback Requests", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "CSAT Score", value: "—", subtext: "Awaiting projection" },
];

export function ProductWorkbench() {
  return (
    <EditableDomainView
      domainId="product"
      domainLabel="Product & Adoption"
      viewId="overview"
      viewTitle="Product Workbench"
      viewDescription="Product strategy, discovery, feature adoption metrics, roadmap governance, and customer feedback."
      kpis={PRODUCT_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Feature ID", align: "left" },
        { key: "title", label: "Feature / Capability", align: "left" },
        { key: "status", label: "Status", align: "left" },
        { key: "category", label: "Stream", align: "left" },
        { key: "owner", label: "PM", align: "left" },
        { key: "date", label: "Target Release", align: "left" },
      ]}
    />
  );
}

export default ProductWorkbench;
