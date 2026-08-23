/**
 * 14A Stage 9 — Availability Graph
 * Canonical: docs/architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md#stage-9
 *
 * For each canonical element, calculate explicit availability:
 *   unavailable → discoverable → mapped → hydrating → active
 *   active → stale → degraded → unavailable
 *   active → superseded
 *
 * Availability is first-class, not inferred from NULL.
 */

export type AvailabilityState =
  | "unavailable"
  | "discoverable"
  | "mapped"
  | "hydrating"
  | "active"
  | "stale"
  | "degraded"
  | "superseded";

export type AvailabilityKind =
  | "entity_type"
  | "entity_instance"
  | "field"
  | "relationship"
  | "document_class"
  | "signal_detector"
  | "metric"
  | "score_dimension"
  | "capability"
  | "execution_route"
  | "template"
  | "view"
  | "memory_scope"
  | "knowledge_scope";

export interface AvailabilityNode {
  kind: AvailabilityKind;
  key: string;
  state: AvailabilityState;
  source?: string;
  providerPath?: string;
  freshnessUntil?: string;
  mappingVersion?: number;
  reason?: string;
}

export interface AvailabilityGraph {
  nodes: Map<string, AvailabilityNode>;
  version: number;
  computedAt: string;
}

export function nextState(
  current: AvailabilityState,
  event:
    | "discovered"
    | "mapped"
    | "hydrate_start"
    | "hydrate_ok"
    | "stale"
    | "degraded"
    | "revoked"
    | "superseded"
    | "recovered"
): AvailabilityState {
  switch (event) {
    case "discovered":
      return current === "unavailable" ? "discoverable" : current;
    case "mapped":
      return current === "discoverable" ? "mapped" : current;
    case "hydrate_start":
      return current === "mapped" ? "hydrating" : current;
    case "hydrate_ok":
      return current === "hydrating" ? "active" : current;
    case "stale":
      return current === "active" ? "stale" : current;
    case "degraded":
      return current === "active" || current === "stale" ? "degraded" : current;
    case "revoked":
      return "unavailable";
    case "superseded":
      return current === "active" ? "superseded" : current;
    case "recovered":
      return current === "degraded" || current === "stale" ? "active" : current;
    default:
      return current;
  }
}

export function recalculate(
  affected: Set<string>,
  existing: AvailabilityGraph,
  hydration: Map<string, { ok: boolean; source: string }>,
  _freshnessPolicy: { ttlMs: number }
): AvailabilityGraph {
  const nodes = new Map(existing.nodes);
  for (const key of affected) {
    const node = nodes.get(key);
    if (!node) {
      nodes.set(key, { kind: "field", key, state: "discoverable" });
      continue;
    }
    const h = hydration.get(key);
    if (h?.ok && node.state === "mapped") nodes.set(key, { ...node, state: "hydrating" });
    else if (h?.ok && node.state === "hydrating")
      nodes.set(key, { ...node, state: "active", source: h.source });
    else if (!h && node.state === "active") {
      // freshness check would mark stale via event externally
    }
  }
  return { nodes, version: existing.version + 1, computedAt: new Date().toISOString() };
}
