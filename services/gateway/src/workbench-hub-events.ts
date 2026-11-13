import { planSignupHydration } from "@spineworkspace/capability";

export const WORKBENCH_SPOKES = ["projection", "work", "kpi", "signal", "capability"] as const;

/** Opening frame for the workbench event stream. It names the hub and the spokes. */
export function workbenchHubInitEvent(tenantId: string, now: Date) {
  const hydration = planSignupHydration(now);
  return {
    status: "connected",
    tenant_id: tenantId,
    hub: "spine_fabric",
    spokes: WORKBENCH_SPOKES,
    technique: "event-driven",
    projection_source: "spine",
    hydration: {
      immediate: hydration.immediatePhase,
      full_sync_due_at: hydration.fullSyncDueAt,
    },
    timestamp: now.toISOString(),
    stream_protocol: "SSE/v1",
  };
}

/** Ask spokes to re-read Spine. This payload is not a provider record. */
export function workbenchHubInvalidationEvent(tenantId: string, now: Date) {
  return {
    tenant_id: tenantId,
    hub: "spine_fabric",
    event: "rehydrate",
    source: "spine",
    spokes: ["work", "kpi", "signal", "projection"],
    timestamp: now.toISOString(),
  };
}
