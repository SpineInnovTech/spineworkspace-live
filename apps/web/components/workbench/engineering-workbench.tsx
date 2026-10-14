"use client";

/**
 * Engineering Workbench — Technical Delivery, Incident Management & Quality surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and sprint/release reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const ENG_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "CI Build Success Rate", value: "99.4%", subtext: "Chunk sidecar", trend: "up", trendValue: "+0.8%", highlight: true },
  { id: "kpi-2", label: "Deployment Frequency", value: "14 / week", subtext: "Zero deploy-on-push", trend: "up", trendValue: "+3" },
  { id: "kpi-3", label: "Mean Time to Resolve", value: "18 mins", subtext: "P0 / P1 incidents", trend: "up", trendValue: "-4m" },
  { id: "kpi-4", label: "Open Technical Debt", value: "4 items", subtext: "Managed backlog", trend: "neutral", trendValue: "Controlled" },
];

const ENG_RECORDS: OperationalRecord[] = [
  {
    id: "ENG-101",
    title: "Zero Deploy-on-Push Verification Gate Enforcement",
    status: "Needs your review",
    owner: "DevOps Lead",
    date: "2026-10-31",
    category: "Release Safety",
    priority: "critical",
    summary: "Validation script check-deployment-policy.mjs strictly preventing automated live mutations.",
  },
  {
    id: "ENG-102",
    title: "Neon Postgres Database Pool Optimization & Autoscaling Rules",
    status: "In progress",
    owner: "Alex K.",
    date: "2026-11-06",
    category: "Infrastructure",
    priority: "high",
    summary: "Connection pooling tuning across edge Worker runtimes to eliminate cold connection latency.",
  },
  {
    id: "ENG-103",
    title: "Local-First Outbox Synchronization Protocol Implementation",
    status: "Approved",
    owner: "Nirmal",
    date: "2026-11-12",
    category: "Frontend Architecture",
    priority: "high",
    summary: "Client-side offline queueing in localStorage with idempotent background flush to pipeline API.",
  },
  {
    id: "ENG-104",
    title: "TypeScript 5.8 Strict Null Safety & Vitest Parallelization",
    status: "Executed",
    owner: "Sarah J.",
    date: "2026-10-11",
    category: "Tooling & Quality",
    priority: "medium",
    summary: "Eliminated tsx/ts transpilation race conditions and enforced zero lint errors across monorepo.",
  },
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
      initialRecords={ENG_RECORDS}
      heroRecord={ENG_RECORDS[0]}
    />
  );
}

export default EngineeringWorkbench;
