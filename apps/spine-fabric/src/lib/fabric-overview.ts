import { FABRIC_CONTEXT_GRAPH_ENDPOINT, fabricGatewayOrigin } from "./fabric-runtime";
import { readFabricSession } from "./fabric-session";
import { overviewFromContextGraph, type FabricOverviewResult } from "@spineworkspace/spine-fabric-ui";
export { overviewFromContextGraph } from "@spineworkspace/spine-fabric-ui";
export type { FabricOverviewResult, FabricStoreOverview, StoreFigure } from "@spineworkspace/spine-fabric-ui";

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
