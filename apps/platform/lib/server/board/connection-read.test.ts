import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...await import("./policy"), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "fixture-session" }));

import { dispatchBoardRequest } from "./dispatch";
import { boardScopeKey, BOARD_SCOPE_HEADER } from "../../board-scope";
import type { BoardActor } from "./types";

const actor: BoardActor = {
  userId: "user-1",
  tenantId: "tenant-1",
  workspaceId: "workspace-1",
  role: "member",
  profile: "member",
  via: "session",
  permissions: ["board.read"],
  policyVersion: "fixture",
  traceId: "fixture-trace",
};
const connection = {
  connectionId: "cnn_fixture",
  tenantId: actor.tenantId,
  workspaceId: actor.workspaceId,
  displayName: "Fixture CRM",
  authorizationStatus: "revoked",
  owner: { actorId: "owner-1", kind: "host" },
  grants: [{
    grantId: "grant-1",
    connectionId: "cnn_fixture",
    tenantId: actor.tenantId,
    scopes: ["company:read"],
    status: "revoked",
    consent: { hidden: true },
  }],
  facts: { persistent: { state: "yes" } },
};
const request = new Request("https://platform.test/api/v1/board/connections/cnn_fixture", {
  headers: { "x-tenant-id": "tenant-forged", "x-workspace-id": "workspace-forged" },
});
const detail = () => dispatchBoardRequest(request, ["connections", "cnn_fixture"]);

describe("governed connection read", () => {
  beforeEach(() => {
    resolveBoardActor.mockResolvedValue(actor);
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns only owner-reported lifecycle fields for the exact reference", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ data: connection }));
    vi.stubGlobal("fetch", fetcher);
    const result = await detail();

    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({
      data: { connection: { id: "cnn_fixture", ownerId: "owner-1", authorizationStatus: "revoked",
        facts: { persistent: { state: "yes" } }, grants: [{ id: "grant-1", scopes: ["company:read"] }] } },
    });
    expect(JSON.stringify(result.body)).not.toContain('"consent"');
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://gateway.fixture/api/v1/marketplace/connections/cnn_fixture");
    expect(new Headers(init.headers).get("x-tenant-id")).toBe(actor.tenantId);
  });

  it.each(["userId", "tenantId", "workspaceId"] as const)("rejects a stale %s on GET before reading the owner", async (field) => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const staleScope = { ...actor, [field]: "previous-fixture-scope" };
    const result = await dispatchBoardRequest(new Request(request.url, {
      headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(staleScope) },
    }), ["connections", "cnn_fixture"]);
    expect(result.status).toBe(409);
    expect(result.body).toMatchObject({ ok: false, error: { code: "scope_changed" } });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("accepts a matching scoped GET while keeping authority in the verified session", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ data: connection })));
    const result = await dispatchBoardRequest(new Request(request.url, {
      headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(actor) },
    }), ["connections", "cnn_fixture"]);
    expect(result.status).toBe(200);
  });

  it("returns the same response for a foreign-workspace reference and a missing reference", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json({ data: { ...connection, workspaceId: "workspace-2" } }))
      .mockResolvedValueOnce(Response.json({}, { status: 404 }));
    vi.stubGlobal("fetch", fetcher);

    const foreign = await detail();
    const missing = await detail();
    expect(foreign.status).toBe(404);
    expect(foreign.body).toEqual(missing.body);
  });

  it("filters the estate by workspace and separates authorization tone from persistence", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ data: [connection, {
      ...connection, connectionId: "cnn_foreign", workspaceId: "workspace-2",
    }] }));
    vi.stubGlobal("fetch", fetcher);
    const result = await dispatchBoardRequest(request, ["surfaces", "connections"]);

    expect(result.body).toMatchObject({ data: { rows: [
      { id: "cnn_fixture", tone: "danger", cells: { authorization: "revoked", persistent: "yes" } },
    ] } });
  });
});
