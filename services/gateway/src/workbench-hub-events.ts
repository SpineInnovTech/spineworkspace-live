import { planSignupHydration } from "@spineworkspace/capability";

/**
 * Gateway transport for workbench events. ADR-2026-11-13-01.
 * The hub is Spine Fabric. This module does not decide policy or which
 * projection changed.
 */

export function workbenchHubInitEvent(tenantId: string, now: Date) {
  const hydration = planSignupHydration(now);
  return {
    status: "connected",
    tenant_id: tenantId,
    hub: "spine_fabric",
    transport: "gateway",
    governance: "separate_authority",
    technique: "hybrid",
    projection_source: "projection_service",
    read_path: [
      "sources",
      "loader_normalizer",
      "pipeline",
      "spine_fabric",
      "canonical_outbox",
      "projection_engine",
      "projection_store",
      "projection_service",
      "workbench",
    ],
    phrase:
      "Spine is the hub, projections are the spokes, events propagate verified change, and commands govern consequential work.",
    hydration: {
      immediate: hydration.immediatePhase,
      full_sync_due_at: hydration.fullSyncDueAt,
    },
    timestamp: now.toISOString(),
    stream_protocol: "SSE/v1",
  };
}

/** Forward a projection.updated event the Projection Engine already named. */
export function workbenchProjectionUpdatedEvent(
  tenantId: string,
  projectionIds: readonly string[],
  now: Date,
) {
  const projections = projectionIds.filter((id) => id.trim().length > 0 && !id.toLowerCase().startsWith("demo_"));
  if (projections.length === 0) {
    throw new Error("projection.updated requires projection ids named by the projection engine");
  }
  return {
    tenant_id: tenantId,
    hub: "spine_fabric",
    transport: "gateway",
    event: "projection.updated",
    source: "spine_outbox",
    projections,
    executable: false,
    timestamp: now.toISOString(),
  };
}
