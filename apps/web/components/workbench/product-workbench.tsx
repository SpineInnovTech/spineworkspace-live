"use client";

/**
 * Product Workbench — Product Strategy, Roadmap & Adoption surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and feature reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const PRODUCT_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Feature Adoption", value: "84.2%", subtext: "Target: 80%", trend: "up", trendValue: "+6.4%", highlight: true },
  { id: "kpi-2", label: "Roadmap Velocity", value: "38 pts/sprint", subtext: "Paced for Q4", trend: "up", trendValue: "+12%" },
  { id: "kpi-3", label: "Feedback Requests", value: "19 open", subtext: "Customer Zero tied", trend: "neutral", trendValue: "Prioritized" },
  { id: "kpi-4", label: "CSAT Score", value: "4.8 / 5.0", subtext: "98 responses", trend: "up", trendValue: "+0.2" },
];

const PRODUCT_RECORDS: OperationalRecord[] = [
  {
    id: "PRD-101",
    title: "UI Bakery Editable Engine Parity Across Domain Projections",
    status: "Needs your review",
    owner: "Lead Product Manager",
    date: "2026-10-31",
    category: "Core UX",
    priority: "critical",
    summary: "Full interactive parity with reference workbenches: status pill dropdowns, inline edits, and outbox syncing.",
  },
  {
    id: "PRD-102",
    title: "Twin Deliberation Modal & Autonomous Action Guardrails",
    status: "In progress",
    owner: "AI Product Lead",
    date: "2026-11-08",
    category: "Twin Intelligence",
    priority: "high",
    summary: "Review step for consequential Twin proposals prior to execution dispatch in Hermes.",
  },
  {
    id: "PRD-103",
    title: "Account Anchor 360 Deep Link Bridge Keys",
    status: "Approved",
    owner: "Platform PM",
    date: "2026-11-15",
    category: "Spine Architecture",
    priority: "high",
    summary: "Universal account resolution ensuring all department records tie to authoritative account entities.",
  },
  {
    id: "PRD-104",
    title: "Granular One Access Role Claims & Permission Audit",
    status: "Executed",
    owner: "Security PM",
    date: "2026-10-09",
    category: "Identity & Policy",
    priority: "medium",
    summary: "Role-based claim verification preventing unentitled domain view expansion.",
  },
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
      initialRecords={PRODUCT_RECORDS}
      heroRecord={PRODUCT_RECORDS[0]}
    />
  );
}

export default ProductWorkbench;
