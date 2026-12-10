import type { BoardSurface } from "@/lib/server/board/types";
import type { NavDestination, NavGroup } from "./navigation-catalog";

/**
 * One Gateway read per Platform module (ADR-2026-12-06-01, condition 5.3). Each module's landing
 * page shows a summary strip from this Board surface, as the KPI row in UX Pilot designs 15–22.
 * `counts` adds the design's other KPI tiles where a Board surface evidences them: one read each,
 * labelled by what the read counts. The strip never fills in the design's sample metrics.
 */
export interface ModuleSummaryRead {
  surface: string;
  records: string;
  counts?: { surface: string; label: string }[];
}

export const MODULE_SUMMARY_READS: Record<string, ModuleSummaryRead> = {
  integrate: {
    surface: "connections",
    records: "Connections",
    counts: [
      { surface: "marketplace", label: "Connectors available" },
      { surface: "integration-projections", label: "Provider authorizations" },
      { surface: "integration-sync", label: "Sync events" },
    ],
  },
  pipelines: {
    surface: "pipelines",
    records: "Pipelines",
    counts: [
      { surface: "runs", label: "Recent runs" },
      { surface: "automations", label: "Automations" },
    ],
  },
  developers: { surface: "developer", records: "Developer records", counts: [{ surface: "usage", label: "Usage meters" }] },
  capabilities: { surface: "capabilities", records: "Runtime layers", counts: [{ surface: "extensions", label: "Catalog extensions" }] },
  intelligence: { surface: "hosts", records: "AI hosts" },
  activation: { surface: "activation", records: "Activation steps" },
  govern: { surface: "governance", records: "Decisions", counts: [{ surface: "audit", label: "Audit events" }] },
  context: {
    surface: "context",
    records: "Context records",
    counts: [
      { surface: "context/sources", label: "Sources" },
      { surface: "context/mappings", label: "Mappings" },
      { surface: "knowledge", label: "Knowledge records" },
    ],
  },
  configure: { surface: "settings", records: "Settings" },
  operations: { surface: "health", records: "Layers observed" },
  admin: {
    surface: "members",
    records: "Members",
    counts: [
      { surface: "workspaces", label: "Workspaces" },
      { surface: "roles", label: "Roles" },
    ],
  },
};

/** The most tiles the primary read contributes, so the counted reads still fit one row of six. */
export function primaryTileLimit(read: ModuleSummaryRead): number {
  return Math.max(1, 6 - (read.counts?.length ?? 0));
}

/** A counted read's tile: the number of records it returned, or "—" with the reason it could not. */
export function countTile(surface: BoardSurface | undefined, label: string, failed: boolean): ModuleSummaryTile {
  if (failed || !surface) return { label, value: "—", detail: "Not readable right now", tone: "neutral" };
  if (surface.state !== "ready" && surface.state !== "partial" && surface.state !== "empty") {
    const state = surface.state.replace(/_/g, " ");
    return { label, value: "—", detail: state.charAt(0).toUpperCase() + state.slice(1), tone: "neutral" };
  }
  return { label, value: String(surface.rows.length), detail: surface.state === "partial" ? "Partial read" : undefined, tone: "neutral" };
}

export interface ModuleSummaryTile {
  label: string;
  value: string;
  detail?: string;
  tone: "neutral" | "success" | "warning";
}

/** Tiles for a read surface: what it returned, what reads healthy, what needs attention, then its own facts. */
export function moduleSummaryTiles(surface: BoardSurface, records: string, limit = 5): ModuleSummaryTile[] {
  const healthy = surface.rows.filter((row) => row.tone === "success").length;
  const attention = surface.rows.filter((row) => row.tone === "warning" || row.tone === "danger").length;
  const toned = surface.rows.some((row) => row.tone);
  const tiles: ModuleSummaryTile[] = [
    { label: records, value: String(surface.rows.length), detail: surface.state === "partial" ? "Partial read" : undefined, tone: "neutral" },
  ];
  if (toned) {
    tiles.push({ label: "Healthy", value: String(healthy), tone: healthy ? "success" : "neutral" });
    tiles.push({ label: "Needs attention", value: String(attention), tone: attention ? "warning" : "neutral" });
  }
  for (const fact of surface.facts ?? []) {
    if (tiles.length >= limit) break;
    tiles.push({ label: fact.label, value: fact.value, tone: fact.tone === "success" ? "success" : fact.tone === "warning" || fact.tone === "danger" ? "warning" : "neutral" });
  }
  return tiles.slice(0, limit);
}

/** The module page a group opens on: its own route when that is a destination, else its first destination. */
export function moduleLanding(group: NavGroup): NavDestination | undefined {
  return group.destinations.find((destination) => destination.route === group.route) ?? group.destinations[0];
}

/**
 * The tabs a module page shows, as the design's tab row: the module's first `limit`
 * destinations, plus the current page when it sits further down the module.
 */
export function moduleTabs(group: NavGroup, currentRoute: string, limit = 6): NavDestination[] {
  const tabs = group.destinations.slice(0, limit);
  const current = group.destinations.find((destination) => destination.route === currentRoute);
  if (current && !tabs.includes(current)) tabs.push(current);
  return tabs;
}
