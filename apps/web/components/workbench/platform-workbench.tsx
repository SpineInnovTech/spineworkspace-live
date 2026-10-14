"use client";

/**
 * Platform Workbench — Spine Fabric, Connectors & Runtime Ecosystem surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and capability reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const PLATFORM_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Connected Capabilities", value: "32 active", subtext: "Zero dead routes", trend: "up", trendValue: "+4", highlight: true },
  { id: "kpi-2", label: "Spine Edge Latency", value: "24 ms", subtext: "Cloudflare D1/KV", trend: "up", trendValue: "-6ms" },
  { id: "kpi-3", label: "Hermes Dispatch Health", value: "100%", subtext: "Governed execution", trend: "up", trendValue: "Zero drops" },
  { id: "kpi-4", label: "Active Host Integrations", value: "5 hosts", subtext: "Claude, ChatGPT, Devin", trend: "neutral", trendValue: "Connected" },
];

const PLATFORM_RECORDS: OperationalRecord[] = [
  {
    id: "PLT-101",
    title: "Host Environment Capability Authorization & Health Verification",
    status: "Needs your review",
    owner: "Platform Lead",
    date: "2026-10-31",
    category: "Capability Registry",
    priority: "critical",
    summary: "Audit of platform.host_environment_inventory matching spine.connection_binding active tokens.",
  },
  {
    id: "PLT-102",
    title: "Neon Lakebase Postgres Schema 055 Partition Verification",
    status: "In progress",
    owner: "Data Platform Lead",
    date: "2026-11-04",
    category: "Data Fabric",
    priority: "high",
    summary: "Checking department table indexing on tenant_id and account_id root anchors.",
  },
  {
    id: "PLT-103",
    title: "D1 SQLite Edge Entity Store Sync Optimization",
    status: "Approved",
    owner: "Edge Engineer",
    date: "2026-11-10",
    category: "Edge Store",
    priority: "high",
    summary: "Reduced replication latency for spine_entities and spine_timeline writes.",
  },
  {
    id: "PLT-104",
    title: "Descope One Access Session Token Renewal & RBAC Claims",
    status: "Executed",
    owner: "Security Architect",
    date: "2026-10-13",
    category: "Identity Plane",
    priority: "medium",
    summary: "Successfully verified JWT claim issuance against four canonical access profiles.",
  },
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
      initialRecords={PLATFORM_RECORDS}
      heroRecord={PLATFORM_RECORDS[0]}
    />
  );
}

export default PlatformWorkbench;
