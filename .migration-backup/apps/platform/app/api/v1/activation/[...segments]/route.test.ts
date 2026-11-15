import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));

import { GET, POST } from "./route";

const actor = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "admin-a", profile: "admin", via: "session" };
const origin = "https://console.test";
const id = "b".repeat(64);
const path = (segments: string[]) => ({ params: Promise.resolve({ segments }) });

function activationRequest(segments: string[], body?: object, headers: Record<string, string> = {}) {
  return new Request(`${origin}/api/v1/activation/${segments.join("/")}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { origin, [BOARD_SCOPE_HEADER]: boardScopeKey(actor), ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

describe("Platform activation boundary", () => {
  beforeEach(() => {
    resolveActor.mockReset().mockResolvedValue(actor);
    getGatewaySessionCredential.mockReset().mockResolvedValue("fixture-session");
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("requires a same-origin administrator and the current workspace for writes", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const segments = ["runs"];
    const payload = { sourceKind: "connection" };
    expect((await POST(activationRequest(segments, payload, { origin: "https://other.test" }), path(segments))).status).toBe(403);
    expect((await POST(activationRequest(segments, payload, { [BOARD_SCOPE_HEADER]: "stale" }), path(segments))).status).toBe(409);
    resolveActor.mockResolvedValue({ ...actor, profile: "member" });
    expect((await POST(activationRequest(segments, payload), path(segments))).status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("forwards a verified credential and the current scope, and retains an owner-reported blocked state", async () => {
    const run = { runId: id, workspaceId: actor.workspaceId, status: "blocked" };
    const fetcher = vi.fn().mockResolvedValue(Response.json({ run }, { status: 409 }));
    vi.stubGlobal("fetch", fetcher);
    const segments = ["runs", id, "steps", "hydration"];
    const result = await POST(activationRequest(segments, { expectedAttempt: 1 }, { "x-tenant-id": "forged" }), path(segments));
    expect(result.status).toBe(409);
    expect(await result.json()).toEqual({ run });
    expect(fetcher).toHaveBeenCalledWith(`https://gateway.fixture/api/v1/activation/${segments.join("/")}`, expect.objectContaining({
      method: "POST",
      headers: expect.objectContaining({
        authorization: "Bearer fixture-session",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      }),
      cache: "no-store",
    }));
  });

  it("withholds a response for another run or workspace", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json({ run: { runId: id, workspaceId: "other-workspace" } }))
      .mockResolvedValueOnce(Response.json({ run: { runId: "a".repeat(64), workspaceId: actor.workspaceId } }));
    vi.stubGlobal("fetch", fetcher);
    const segments = ["runs", id];
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await GET(activationRequest(segments), path(segments));
      expect(result.status).toBe(502);
      expect(await result.json()).toEqual({ error: "activation_invalid_response" });
    }
  });
});
