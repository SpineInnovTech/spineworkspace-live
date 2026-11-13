/**
 * Workbench hub and spoke. ADR-2026-11-13-01.
 *
 * Spine Fabric is the hub. Domain projections are the spokes. Gateway only
 * routes. Governance remains the policy authority. Events propagate verified
 * change. Commands govern consequential work.
 */

export const SPINE_HUB_PHRASE =
  "Spine is the hub, projections are the spokes, events propagate verified change, and commands govern consequential work.";

export const WORKBENCH_READ_PATH = [
  "sources",
  "loader_normalizer",
  "pipeline",
  "spine_fabric",
  "canonical_outbox",
  "projection_engine",
  "projection_store",
  "projection_service",
  "workbench",
] as const;

export const DIRECT_COMMAND_STEPS = [
  "immediate_read",
  "capability_resolution",
  "policy_check",
  "approval",
  "command_preparation",
] as const;

export const EVENT_PROPAGATION_STEPS = [
  "ingestion",
  "projection_invalidation",
  "signal",
  "continuity",
  "audit_evidence",
  "reconciliation",
  "live_ui_refresh",
] as const;

export const VERIFIED_CHANGE_EVENTS = [
  "action.proposed",
  "action.approved",
  "execution.dispatched",
  "provider.acknowledged",
  "execution.reconciling",
  "execution.reconciled",
  "spine.promoted",
  "projection.updated",
] as const;

export type VerifiedChangeEvent = (typeof VERIFIED_CHANGE_EVENTS)[number];

export function interactionMode(step: string): "command" | "event" | "unknown" {
  if ((DIRECT_COMMAND_STEPS as readonly string[]).includes(step)) return "command";
  if ((EVENT_PROPAGATION_STEPS as readonly string[]).includes(step)) return "event";
  return "unknown";
}

export interface SpineHubRoute {
  projections: string[];
  refreshProjection: boolean;
  executable: false;
  reason: string;
}

function namedProjections(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0 && !item.toLowerCase().startsWith("demo_"),
  );
}

/**
 * Apply a verified-change event. The client refreshes only the projection ids
 * the Projection Engine already named on `projection.updated`.
 */
export function routeSpineHubEvent(event: {
  type: string;
  source?: unknown;
  demo?: unknown;
  projections?: unknown;
}): SpineHubRoute {
  const closed = (reason: string): SpineHubRoute => ({
    projections: [],
    refreshProjection: false,
    executable: false,
    reason,
  });
  if (event.type === "ping" || event.type === "init") return closed("transport");
  if (
    event.source === "provider_api" ||
    event.source === "provider" ||
    event.source === "demo" ||
    event.demo === true
  ) {
    return closed("A provider observation or demo row is not a projection.");
  }
  if (event.type === "provider.acknowledged") {
    return closed("Provider acknowledgement is not completion.");
  }
  if (event.type !== "projection.updated") {
    if ((VERIFIED_CHANGE_EVENTS as readonly string[]).includes(event.type)) {
      return closed("Lifecycle event. The projection engine names the views that change.");
    }
    return closed("ignored");
  }
  if (event.source !== "spine" && event.source !== "spine_outbox") {
    return closed("A projection update comes from the Spine outbox.");
  }
  const projections = namedProjections(event.projections);
  if (projections.length === 0) {
    return closed("The projection engine did not name an affected view.");
  }
  return {
    projections,
    refreshProjection: true,
    executable: false,
    reason: "Re-read the named projection. The client does not choose the view.",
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
      "Demo work is not a Spine Fabric record. The workbench shows it so the layout is visible. Actions stay closed until a real Spine work record exists.",
  }),
]);

export const SPINE_HUB_TOOLTIP =
  "Spine Fabric is the hub. Projections are the spokes. Events propagate verified change, and commands govern consequential work. Gateway only routes. A provider API response is not the projection. Signup loads the creamy slice now and the full sync within 12 hours.";
