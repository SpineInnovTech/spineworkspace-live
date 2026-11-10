import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveActor, executeTwinIntent, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  executeTwinIntent: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/twin-runtime", () => ({ executeTwinIntent, getTwinRun: vi.fn(), listTwinRuns: vi.fn() }));

import { POST } from "./route";
import { GET as listRecords } from "./context-records/route";

const actor = { userId: "member-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };

function objective(headers: Record<string, string>, extras: Record<string, unknown> = {}) {
  return new Request("https://console.test/api/v1/twin", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({
      question: "Review this company",
      tenantId: "another-tenant",
      anchors: [{ id: "notes", label: "Notes", text: "Fixture context", source: "canonical", observedAt: "2026-11-09" }],
      ...extras,
    }),
  });
}

describe("Twin Home objective boundary", () => {
  beforeEach(() => {
    resolveActor.mockReset().mockResolvedValue(actor);
    executeTwinIntent.mockReset().mockResolvedValue({ record: { persistence: "ephemeral" } });
  });

  it("blocks cross-origin browser requests before resolving an actor", async () => {
    const response = await POST(objective({ cookie: "iw_session=fixture", origin: "https://other.test" }));
    expect(response.status).toBe(403);
    expect(resolveActor).not.toHaveBeenCalled();
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });

  it("uses the server actor and labels browser evidence as user-supplied", async () => {
    const response = await POST(objective({ cookie: "iw_session=fixture", origin: "https://console.test" }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(executeTwinIntent).toHaveBeenCalledWith(actor, {
      question: "Review this company",
      intent: "chat",
      anchors: [{ id: "notes", label: "Notes", text: "Fixture context", source: "user" }],
    });
  });

  it("preserves explicit bearer requests and denies guest execution", async () => {
    const request = () => objective({ authorization: "Bearer fixture" });
    expect((await POST(request())).status).toBe(200);
    executeTwinIntent.mockClear();
    resolveActor.mockResolvedValue({ ...actor, profile: "guest" });
    expect((await POST(request())).status).toBe(403);
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });
});

const selection = { projection: "account-success", view: "accounts", id: "account-1", type: "account" };
const view = { id: "accounts", path: "accounts", entity: "account", label: "Accounts" };
const profile = {
  status: "configured", projectionId: selection.projection, selectedView: view,
  dimensions: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
  navigation: { work: [view] },
};
const ownedRow = {
  id: selection.id, entity_type: "account", name: "Fixture account", tenant_id: actor.tenantId,
  metadata: { workspaceId: actor.workspaceId, ownerUserId: actor.userId },
};
const alternateRows = [
  { ...ownedRow, id: "foreign-workspace", name: "Private workspace", metadata: { ...ownedRow.metadata, workspaceId: "workspace-b" } },
  { ...ownedRow, id: "foreign-owner", name: "Private owner", metadata: { ...ownedRow.metadata, ownerUserId: "member-2" } },
  { ...ownedRow, id: "foreign-tenant", name: "Private tenant", tenant_id: "tenant-b" },
  { ...ownedRow, id: "unknown-scope", name: "Unknown scope", metadata: { ownerUserId: actor.userId } },
  { ...ownedRow, id: "conflicting-scope", name: "Conflicting scope", metadata: { ...ownedRow.metadata, workspace_id: "workspace-b" } },
];
const observedAt = new Date(Date.now() - 10_000).toISOString();

function freshBundle(overrides: Record<string, unknown> = {}) {
  const now = Date.now();
  return {
    contextId: "context-fixture",
    tenantId: actor.tenantId,
    principal: { principalId: actor.userId, workspaceId: actor.workspaceId },
    projection: { projectionId: selection.projection, viewId: view.id },
    selection: {
      entityId: selection.id, entityType: selection.type,
      fields: {
        displayLabel: "Fresh fixture account",
        lifecycleState: "active",
        attributes: { ownerUserId: actor.userId, healthScore: 71, privateNote: "Never forward", access_token: "fixture-secret" },
      },
    },
    entityContext: { anchor: { canonicalId: selection.id, canonicalType: selection.type } },
    freshness: { sources: [{ sourceRef: `spine:${selection.id}`, observedAt, status: "recent" }] },
    receipt: { assembledAt: new Date(now).toISOString() },
    expiresAt: new Date(now + 60_000).toISOString(),
    ...overrides,
  };
}

function stubGateway({ rows = [ownedRow, ...alternateRows], bundle = freshBundle(), upstreamProfile = profile }: {
  rows?: unknown[];
  bundle?: Record<string, unknown>;
  upstreamProfile?: typeof profile;
} = {}) {
  const fetcher = vi.fn(async (input: string, init: RequestInit) => {
    const url = new URL(input);
    const headers = new Headers(init.headers);
    expect(url.origin).toBe("https://gateway.fixture");
    expect(headers.get("authorization")).toBe("Bearer verified-fixture");
    expect(headers.get("x-tenant-id")).toBe(actor.tenantId);
    expect(headers.has("x-workspace-id")).toBe(false);
    switch (url.pathname) {
      case "/api/v1/auth/me":
        return Response.json({ user: { id: actor.userId }, tenant: { id: actor.tenantId },
          tenant_id: actor.tenantId, allowed_domains: [selection.projection] });
      case "/api/v1/projections/profile":
        expect(url.searchParams.get("projection")).toBe(selection.projection);
        return Response.json({ profile: upstreamProfile });
      case `/api/v1/projections/compose/${selection.projection}`:
        expect(url.searchParams.get("view")).toBe(view.path);
        return Response.json({
          workbench: {
            tenant_id: actor.tenantId, workspace_id: actor.workspaceId, projection_id: selection.projection,
            profile: upstreamProfile, entities: { account: rows },
          },
          metadata: { source_tenants: [actor.tenantId] },
        });
      case "/api/v1/context:fetch":
        expect(init.method).toBe("POST");
        expect(JSON.parse(String(init.body))).toEqual({
          projection: { projectionId: selection.projection, viewId: view.id },
          selection: { entityId: selection.id, entityType: selection.type },
          requestedScopes: ["entity"], relationshipDepth: 0, purpose: "twin_objective",
          returnState: { route: "/intelligence/twin", projectionId: selection.projection, selectionId: selection.id },
        });
        return Response.json(bundle);
      default:
        return Response.json({}, { status: 404 });
    }
  });
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}

const picker = (query = "") => new Request(`https://console.test/api/v1/twin/context-records${query}`, {
  headers: { "x-tenant-id": "tenant-forged", "x-workspace-id": "workspace-forged" },
});
const selectedObjective = (contextRecord = selection, extra: Record<string, unknown> = {}) =>
  objective({ authorization: "Bearer spoofed", "x-tenant-id": "tenant-forged", "x-workspace-id": "workspace-forged" }, {
    contextRecord, ...extra,
  });

describe("Twin business record selection", () => {
  beforeEach(() => {
    resolveActor.mockReset().mockResolvedValue(actor);
    getGatewaySessionCredential.mockReset().mockResolvedValue("verified-fixture");
    executeTwinIntent.mockReset().mockResolvedValue({ record: { persistence: "ephemeral" } });
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("lists only domain-authorized views and workspace-owned records", async () => {
    const fetcher = stubGateway();
    const domain = await listRecords(picker());
    expect(await domain.json()).toEqual({ domains: [selection.projection] });
    expect(domain.headers.get("cache-control")).toBe("private, no-store");
    const views = await listRecords(picker("?projection=account-success"));
    expect(await views.json()).toEqual({ views: [{ id: view.id, path: view.path, type: "account", label: view.label }] });
    const records = await listRecords(picker("?projection=account-success&view=accounts"));
    expect(await records.json()).toEqual({ records: [{ id: selection.id, type: selection.type, label: ownedRow.name }] });
    expect(fetcher.mock.calls.some(([url]) => url.endsWith("/context:fetch"))).toBe(false);
  });

  it("denies direct guest and local API-key reads without touching Gateway", async () => {
    const fetcher = stubGateway();
    resolveActor.mockResolvedValueOnce({ ...actor, profile: "guest" }).mockResolvedValueOnce({ ...actor, via: "api-key" });
    expect((await listRecords(picker())).status).toBe(403);
    expect((await POST(selectedObjective())).status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });

  it("passes only fresh policy-projected fields to Twin and reserves the server evidence identifier", async () => {
    const fetcher = stubGateway();
    const response = await POST(selectedObjective(selection, { anchors: [
      { id: "SPINE-CONTEXT", label: "Untrusted impersonation", text: "Fake" },
      { id: "notes", label: "Notes", text: "User note", source: "spine" },
    ] }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      businessContext: { label: "Fresh fixture account", observedAt, freshness: "recent" },
    });
    const [, input] = executeTwinIntent.mock.calls[0];
    expect(input.anchors).toEqual([
      {
        id: "spine-context", label: "Authorized business record", source: "spine-context-fetch", observedAt,
        text: JSON.stringify({ type: "account", sourceFreshness: "recent", lifecycleState: "active", healthScore: 71 }),
      },
      { id: "notes", label: "Notes", text: "User note", source: "user" },
    ]);
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it.each(alternateRows.map(({ id }) => id))("denies direct selection of %s before Context Fetch and Twin", async (id) => {
    const fetcher = stubGateway();
    expect((await POST(selectedObjective({ ...selection, id }))).status).toBe(404);
    expect(fetcher.mock.calls.some(([url]) => url.endsWith("/context:fetch"))).toBe(false);
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });

  it("rejects a projection response for a different workspace", async () => {
    stubGateway({ upstreamProfile: { ...profile, dimensions: { ...profile.dimensions, workspaceId: "workspace-b" } } });
    expect((await listRecords(picker("?projection=account-success&view=accounts"))).status).toBe(404);
    expect((await POST(selectedObjective())).status).toBe(404);
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });

  it.each([
    ["empty authority response", { empty: true, contextId: null }, 404],
    ["different tenant", freshBundle({ tenantId: "tenant-b" }), 404],
    ["different workspace", freshBundle({ principal: { principalId: actor.userId, workspaceId: "workspace-b" } }), 404],
    ["different principal", freshBundle({ principal: { principalId: "member-2", workspaceId: actor.workspaceId } }), 404],
    ["different anchor", freshBundle({ entityContext: { anchor: { canonicalId: "account-2", canonicalType: "account" } } }), 404],
    ["new record owner", freshBundle({ selection: {
      entityId: selection.id, entityType: selection.type, fields: { attributes: { ownerUserId: "member-2" } },
    } }), 404],
    ["expired bundle", freshBundle({ expiresAt: new Date(Date.now() - 1_000).toISOString() }), 503],
    ["wrong source stamp", freshBundle({ freshness: {
      sources: [{ sourceRef: "spine:account-2", observedAt, status: "live" }],
    } }), 503],
  ] as const)("blocks inference on %s", async (_name, bundle, status) => {
    stubGateway({ bundle });
    expect((await POST(selectedObjective())).status).toBe(status);
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });
});
