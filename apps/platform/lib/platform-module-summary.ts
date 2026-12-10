import type { BoardSurface } from "@/lib/server/board/types";
import type { NavDestination, NavGroup } from "./navigation-catalog";

/**
 * One Gateway read per Platform module (ADR-2026-12-06-01, condition 5.3). Each module's landing
 * page shows a summary strip from this Board surface, as the KPI row in UX Pilot designs 15–22.
 * The strip only counts what the read returned; it never fills in the design's sample metrics.
 */
export const MODULE_SUMMARY_READS: Record<string, { surface: string; records: string }> = {
  integrate: { surface: "connections", records: "Connections" },
  pipelines: { surface: "pipelines", records: "Pipelines" },
  developers: { surface: "developer", records: "Developer records" },
  capabilities: { surface: "capabilities", records: "Runtime layers" },
  intelligence: { surface: "hosts", records: "AI hosts" },
  activation: { surface: "activation", records: "Activation steps" },
  govern: { surface: "governance", records: "Decisions" },
  context: { surface: "context", records: "Context records" },
  configure: { surface: "settings", records: "Settings" },
  operations: { surface: "health", records: "Layers observed" },
  admin: { surface: "members", records: "Members" },
};

export interface ModuleSummaryTile {
  label: string;
  value: string;
  detail?: string;
  tone: "neutral" | "success" | "warning";
}

/** Tiles for a read surface: what it returned, what reads healthy, what needs attention, then its own facts. */
export function moduleSummaryTiles(surface: BoardSurface, records: string): ModuleSummaryTile[] {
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
    if (tiles.length >= 5) break;
    tiles.push({ label: fact.label, value: fact.value, tone: fact.tone === "success" ? "success" : fact.tone === "warning" || fact.tone === "danger" ? "warning" : "neutral" });
  }
  return tiles;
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
