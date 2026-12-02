import { describe, expect, it, vi } from "vitest";

import {
  loadFabricOverview,
  overviewFromContextGraph,
  parseContextGraph,
  type ContextGraphEvidence,
} from "./fabric-overview";
import { readFabricSession } from "./fabric-session";

const ORIGIN = "https://gateway.test";
const OBSERVED = "2026-12-02T10:15:00.000Z";

const session = (headers: HeadersInit = { authorization: "Bearer token-1" }) => new Headers(headers);

const actor = Response.json({
  actor_id: "user-1",
  tenant_id: "tenant-a",
  workspace_id: "workspace-a",
  roles: ["member"],
});

const graph = (overrides: Record<string, unknown> = {}) =>
  Response.json({
    version: "context-graph.v1",
    scope: { tenantId: "tenant-a", workspaceId: "workspace-a", principalId: "user-1" },
    observedAt: OBSERVED,
    truncated: false,
    nodes: [
      { id: "n1", label: "Northwind", type: "account", version: 1, source: "hubspot", admittedAt: OBSERVED, evidenceRef: `intake:${"a".repeat(64)}` },
      { id: "n2", label: "Acme", type: "account", version: 1, source: null, admittedAt: OBSERVED, evidenceRef: `intake:${"b".repeat(64)}` },
      { id: "n3", label: "Priya", type: "person", version: 1, source: "hubspot", admittedAt: OBSERVED, evidenceRef: `intake:${"c".repeat(64)}` },
    ],
    edges: [
      { id: "e1", from: "n1", to: "n3", relation: "works_at", observedAt: OBSERVED },
      { id: "e2", from: "n2", to: "n3", relation: "works_at", observedAt: OBSERVED },
    ],
    ...overrides,
  });

describe("context-graph.v1 reader", () => {
  it("accepts the contract's shape and rejects everything else", async () => {
    const evidence = parseContextGraph(await graph().json());
    expect(evidence).toMatchObject({ observedAt: OBSERVED, truncated: false });
    expect(evidence?.nodes).toEqual([{ type: "account" }, { type: "account" }, { type: "person" }]);
    expect(evidence?.edges).toEqual([{ relation: "works_at" }, { relation: "works_at" }]);

    for (const invalid of [
      null,
      {},
      { ...(await graph().json()), version: "context-graph.v2" },
      { ...(await graph().json()), observedAt: "not-a-date" },
      { ...(await graph().json()), nodes: "nope" },
      { ...(await graph().json()), truncated: "false" },
      { ...(await graph().json()), nodes: [{ id: "n1" }] },
    ]) {
      expect(parseContextGraph(invalid)).toBeNull();
    }
  });
});

describe("overview mapping", () => {
  it("maps only the two stores the Gateway reports", () => {
    const evidence: ContextGraphEvidence = {
      observedAt: OBSERVED,
      truncated: false,
      nodes: [{ type: "account" }, { type: "person" }],
      edges: [{ relation: "works_at" }],
    };
    const overview = overviewFromContextGraph(evidence, { tenantId: "tenant-a", workspaceId: "workspace-a" });
    expect(Object.keys(overview.stores)).toEqual(["canonical-entities", "relationships"]);
    expect(overview.stores["canonical-entities"]).toMatchObject({ value: "2", caption: "2 entity types", partial: false });
    expect(overview.stores.relationships).toMatchObject({ value: "1", caption: "1 relation types", partial: false });
    expect(overview.consumption).toEqual({});
    expect(overview.processing).toEqual({});
    expect(overview.quality).toEqual({ metrics: {} });
  });

  it("marks a truncated answer as a lower bound rather than a total", () => {
    const overview = overviewFromContextGraph(
      { observedAt: OBSERVED, truncated: true, nodes: [{ type: "account" }], edges: [] },
      { tenantId: "tenant-a", workspaceId: "workspace-a" },
    );
    expect(overview.stores["canonical-entities"]).toMatchObject({ value: "1+", partial: true });
    expect(overview.stores["canonical-entities"]?.caption).toContain("lower bound");
    expect(overview.stores.relationships).toMatchObject({ value: "0+", partial: true });
  });
});

describe("session seam", () => {
  it("has no identity without a bearer", async () => {
    const fetchImpl = vi.fn();
    expect(await readFabricSession(new Headers(), { origin: ORIGIN, fetchImpl: fetchImpl as unknown as typeof fetch })).toEqual({ status: "signed_out" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("takes its claims from the Gateway, never from the request", async () => {
    const fetchImpl = vi.fn(async () => actor.clone());
    const result = await readFabricSession(session(), { origin: ORIGIN, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result).toEqual({
      status: "verified",
      session: { bearer: "token-1", tenantId: "tenant-a", workspaceId: "workspace-a", userId: "user-1", roles: ["member"] },
    });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${ORIGIN}/api/v1/workbench/actor`);
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer token-1");
  });
});

describe("overview loader", () => {
  it("does not call the Gateway at all when signed out", async () => {
    const fetchImpl = vi.fn();
    const result = await loadFabricOverview({ headers: new Headers(), origin: ORIGIN, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result).toEqual({ status: "signed_out" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("maps a verified session and the context graph into the overview", async () => {
    const fetchImpl = vi.fn(async (url: string) => (url.endsWith("/api/v1/workbench/actor") ? actor.clone() : graph()));
    const result = await loadFabricOverview({ headers: session(), origin: ORIGIN, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("expected ready");
    expect(result.overview.observedAt).toBe(OBSERVED);
    expect(result.overview.scope).toEqual({ tenantId: "tenant-a", workspaceId: "workspace-a" });
    expect(result.overview.stores["canonical-entities"]?.value).toBe("3");
    expect(result.overview.stores.relationships?.value).toBe("2");

    const [graphUrl, graphInit] = fetchImpl.mock.calls[1] as unknown as [string, RequestInit];
    expect(graphUrl).toBe(`${ORIGIN}/api/v1/context-graph`);
    expect(graphInit.headers).toMatchObject({ authorization: "Bearer token-1", "x-expected-workspace-id": "workspace-a" });
  });

  it("reports a refusal, an outage and invalid evidence as themselves", async () => {
    const denied = vi.fn(async () => Response.json({ error: "forbidden" }, { status: 403 }));
    expect(await loadFabricOverview({ headers: session(), origin: ORIGIN, fetchImpl: denied as unknown as typeof fetch })).toEqual({ status: "denied" });

    const signedOut = vi.fn(async () => Response.json({ error: "invalid_token" }, { status: 401 }));
    expect(await loadFabricOverview({ headers: session(), origin: ORIGIN, fetchImpl: signedOut as unknown as typeof fetch })).toEqual({ status: "signed_out" });

    const outage = vi.fn(async (url: string) =>
      url.endsWith("/api/v1/workbench/actor") ? actor.clone() : Response.json({ error: "context_graph_unavailable" }, { status: 503 }),
    );
    expect(await loadFabricOverview({ headers: session(), origin: ORIGIN, fetchImpl: outage as unknown as typeof fetch })).toEqual({
      status: "unavailable",
      endpoint: "/api/v1/context-graph",
      detail: "gateway_503",
    });

    const invalid = vi.fn(async (url: string) =>
      url.endsWith("/api/v1/workbench/actor") ? actor.clone() : Response.json({ version: "context-graph.v1" }),
    );
    expect(await loadFabricOverview({ headers: session(), origin: ORIGIN, fetchImpl: invalid as unknown as typeof fetch })).toEqual({
      status: "unavailable",
      endpoint: "/api/v1/context-graph",
      detail: "context_graph_invalid",
    });
  });
});
