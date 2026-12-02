import { FABRIC_CONTEXT_GRAPH_ENDPOINT, fabricGatewayOrigin } from "./fabric-runtime";
import { readFabricSession } from "./fabric-session";
import type { ConsumptionId, ProcessingId, QualityId, StoreId } from "./store-catalogue";

/**
 * The data seam for Fabric Home.
 *
 * One loader reads the Gateway for a verified session and maps what the Gateway actually returns into the
 * overview's ids. Nothing else fills those ids: a store the Gateway does not report stays absent, and the
 * component renders "Not connected".
 *
 * Today one capability is mapped — `GET /api/v1/context-graph` (`context-graph.v1`, PL22) supplies the
 * canonical-entity and relationship counts and their observation time. The remaining panels need capabilities
 * that do not exist yet; `apps/spine-fabric/WIRING.md` names each one.
 */

export interface StoreFigure {
  /** The value as displayed: a count, or a lower bound such as "100+". */
  value: string;
  /** What the value counts, in the design's vocabulary. */
  caption: string;
  /** When the Gateway observed it (ISO 8601). */
  observedAt: string;
  /** True when the source truncated its list, so the value is a lower bound. */
  partial: boolean;
}

export interface FabricStoreOverview {
  observedAt: string;
  scope: { tenantId: string; workspaceId: string };
  stores: Partial<Record<StoreId, StoreFigure>>;
  consumption: Partial<Record<ConsumptionId, StoreFigure>>;
  processing: Partial<Record<ProcessingId, StoreFigure>>;
  quality: { score?: StoreFigure; metrics: Partial<Record<QualityId, StoreFigure>> };
}

export type FabricOverviewResult =
  | { status: "signed_out" }
  | { status: "denied" }
  | { status: "unavailable"; endpoint: string; detail: string }
  | { status: "ready"; overview: FabricStoreOverview };

export interface FabricOverviewOptions {
  headers: Headers;
  origin?: string;
  fetchImpl?: typeof fetch;
}

/** The parts of `context-graph.v1` this view consumes. */
export interface ContextGraphEvidence {
  observedAt: string;
  truncated: boolean;
  nodes: { type: string }[];
  edges: { relation: string }[];
}

/**
 * A narrow reader for `context-graph.v1`.
 *
 * The canonical validator is `parseContextGraphEvidence` in `@spineworkspace/contracts`. Spine Fabric does not
 * take that dependency yet (its types ship from `dist`, which would put a package build in every app build),
 * so this reader accepts only the shape used above and rejects everything else. It is replaced by the canonical
 * parser when the app takes the SDK in step 11; WIRING.md records that.
 */
export function parseContextGraph(payload: unknown): ContextGraphEvidence | null {
  if (!payload || typeof payload !== "object") return null;
  const value = payload as Record<string, unknown>;
  if (value.version !== "context-graph.v1") return null;
  if (typeof value.truncated !== "boolean") return null;
  if (typeof value.observedAt !== "string" || Number.isNaN(Date.parse(value.observedAt))) return null;
  if (!Array.isArray(value.nodes) || !Array.isArray(value.edges)) return null;

  const nodes: ContextGraphEvidence["nodes"] = [];
  for (const raw of value.nodes) {
    if (!raw || typeof raw !== "object") return null;
    const node = raw as Record<string, unknown>;
    if (typeof node.id !== "string" || typeof node.type !== "string") return null;
    nodes.push({ type: node.type });
  }
  const edges: ContextGraphEvidence["edges"] = [];
  for (const raw of value.edges) {
    if (!raw || typeof raw !== "object") return null;
    const edge = raw as Record<string, unknown>;
    if (typeof edge.id !== "string" || typeof edge.relation !== "string") return null;
    edges.push({ relation: edge.relation });
  }
  return { observedAt: value.observedAt, truncated: value.truncated, nodes, edges };
}

const distinct = (values: string[]): number => new Set(values).size;

/** Map the one capability this app reads today onto the overview's ids. Everything else stays absent. */
export function overviewFromContextGraph(
  evidence: ContextGraphEvidence,
  scope: FabricStoreOverview["scope"],
): FabricStoreOverview {
  const bound = (count: number) => (evidence.truncated ? `${count}+` : String(count));
  const lowerBound = evidence.truncated ? " · lower bound" : "";
  const { observedAt, truncated } = evidence;
  return {
    observedAt,
    scope,
    stores: {
      "canonical-entities": {
        value: bound(evidence.nodes.length),
        caption: `${distinct(evidence.nodes.map((node) => node.type))} entity types${lowerBound}`,
        observedAt,
        partial: truncated,
      },
      relationships: {
        value: bound(evidence.edges.length),
        caption: `${distinct(evidence.edges.map((edge) => edge.relation))} relation types${lowerBound}`,
        observedAt,
        partial: truncated,
      },
    },
    consumption: {},
    processing: {},
    quality: { metrics: {} },
  };
}

export async function loadFabricOverview(options: FabricOverviewOptions): Promise<FabricOverviewResult> {
  const origin = (options.origin ?? fabricGatewayOrigin()).replace(/\/+$/, "");
  const fetchImpl = options.fetchImpl ?? fetch;

  const sessionResult = await readFabricSession(options.headers, { origin, fetchImpl });
  if (sessionResult.status !== "verified") return sessionResult;

  const { session } = sessionResult;
  const response = await fetchImpl(`${origin}${FABRIC_CONTEXT_GRAPH_ENDPOINT}`, {
    headers: {
      accept: "application/json",
      authorization: `Bearer ${session.bearer}`,
      "x-expected-workspace-id": session.workspaceId,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);

  if (!response) return { status: "unavailable", endpoint: FABRIC_CONTEXT_GRAPH_ENDPOINT, detail: "gateway_unreachable" };
  if (response.status === 401) return { status: "signed_out" };
  if (response.status === 403) return { status: "denied" };
  if (response.status === 409)
    return { status: "unavailable", endpoint: FABRIC_CONTEXT_GRAPH_ENDPOINT, detail: "workspace_scope_changed" };
  if (!response.ok)
    return { status: "unavailable", endpoint: FABRIC_CONTEXT_GRAPH_ENDPOINT, detail: `gateway_${response.status}` };

  const evidence = parseContextGraph(await response.json().catch(() => null));
  if (!evidence)
    return { status: "unavailable", endpoint: FABRIC_CONTEXT_GRAPH_ENDPOINT, detail: "context_graph_invalid" };

  return {
    status: "ready",
    overview: overviewFromContextGraph(evidence, {
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
    }),
  };
}
