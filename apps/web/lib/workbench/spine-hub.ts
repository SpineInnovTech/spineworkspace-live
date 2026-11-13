/**
 * Workbench hub and spoke.
 *
 * Spine Fabric is the hub. Work, KPI, signal, projection, and capability
 * surfaces are spokes. A spoke refreshes only when the hub emits an event.
 * The event names which spoke should re-read the Spine projection. It does
 * not carry provider rows, and it never executes.
 */

export const WORKBENCH_SPOKES = ["projection", "work", "kpi", "signal", "capability"] as const;

export type WorkbenchSpoke = (typeof WORKBENCH_SPOKES)[number];

export const SPINE_HUB_EVENT_TYPES = [
  "invalidation",
  "signal",
  "proposal",
  "sync",
  "node_update",
  "canvas_hydrate",
] as const;

export interface SpineHubRoute {
  spokes: WorkbenchSpoke[];
  refreshProjection: boolean;
  executable: false;
  reason: string;
}

function isSpoke(value: unknown): value is WorkbenchSpoke {
  return typeof value === "string" && (WORKBENCH_SPOKES as readonly string[]).includes(value);
}

export function routeSpineHubEvent(event: {
  type: string;
  source?: unknown;
  demo?: unknown;
  spokes?: unknown;
}): SpineHubRoute {
  if (event.type === "ping" || event.type === "init") {
    return { spokes: [], refreshProjection: false, executable: false, reason: "transport" };
  }
  if (event.source === "provider_api" || event.source === "demo" || event.demo === true) {
    return {
      spokes: [],
      refreshProjection: false,
      executable: false,
      reason: "A provider API call or demo row is not a Spine projection.",
    };
  }
  const known = (SPINE_HUB_EVENT_TYPES as readonly string[]).includes(event.type);
  if (!known && event.source !== "spine") {
    return { spokes: [], refreshProjection: false, executable: false, reason: "ignored" };
  }
  const requested = Array.isArray(event.spokes) ? event.spokes.filter(isSpoke) : [];
  const spokes = requested.length > 0 ? requested : (["projection", "work", "signal"] as WorkbenchSpoke[]);
  return {
    spokes,
    refreshProjection: true,
    executable: false,
    reason: "Re-read the Spine projection for the named spokes.",
  };
}

export interface SignupDemoRecord {
  id: string;
  label: string;
  kind: "account" | "work";
  tooltip: string;
}

export const SIGNUP_DEMO_RECORDS: readonly SignupDemoRecord[] = Object.freeze([
  Object.freeze({
    id: "demo_account_primary",
    label: "Northwind (demo account)",
    kind: "account" as const,
    tooltip:
      "Demo data. The creamy Spine slice replaces this as soon as signup hydration lands. The full sync follows within 12 hours. This row cannot execute.",
  }),
  Object.freeze({
    id: "demo_work_followup",
    label: "Renewal follow-up (demo work)",
    kind: "work" as const,
    tooltip:
      "Demo work is not a Spine Fabric record. The workbench spoke shows it so the layout is visible. Actions stay closed until a real Spine work event arrives.",
  }),
]);

export const SPINE_HUB_TOOLTIP =
  "Spine Fabric is the hub. This spoke refreshes from Spine events. A provider API response is not the projection, and nothing executes without a Spine record. Signup loads the creamy slice now and the full sync within 12 hours.";
