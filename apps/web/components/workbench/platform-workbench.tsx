"use client";

/**
 * Platform Workbench — Spine Fabric, Connectors & Runtime Ecosystem surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (var(--iw-primary), var(--iw-navy), var(--iw-spine), var(--iw-border), rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and capability reviews.
 *
 * ZERO-FIXTURE CANON:
 * Capabilities, fabric latency, and runtime integrations hydrate from authorized Spine projections;
 * no synthetic counts or hardcoded figures.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI } from "@/components/l1/shared/editable-domain-view";

const PLATFORM_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Connected Capabilities", value: "—", subtext: "Awaiting projection", highlight: true },
  { id: "kpi-2", label: "Spine Edge Latency", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-3", label: "Hermes Dispatch Health", value: "—", subtext: "Awaiting projection" },
  { id: "kpi-4", label: "Active Host Integrations", value: "—", subtext: "Awaiting projection" },
];

export function PlatformWorkbench() {
  return (
    <EditableDomainView
      domainId="it-admin"
      domainLabel="Platform & Ecosystem"
      viewId="overview"
      viewTitle="Platform Workbench"
      viewDescription="Authoritative Spine data fabric, connected capability registry, host execution runtimes, and health monitors."
      kpis={PLATFORM_KPIS}
      initialRecords={[]}
      columns={[
        { key: "id", label: "Capability ID", align: "left" },
        { key: "title", label: "Capability / Runtime", align: "left" },
        { key: "status", label: "Health / Status", align: "left" },
        { key: "category", label: "Category", align: "left" },
        { key: "owner", label: "Custodian", align: "left" },
        { key: "date", label: "Last Verified", align: "left" },
      ]}
    />
  );
}

export default PlatformWorkbench;
