import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));
import { GET, PUT } from "./route";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin", via: "session" };
const scope = boardScopeKey(actor);
function evidence() { return { version: "pipeline-console.v1", scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
  observedAt: "2026-11-10T12:00:00Z", workflow: { id: "normalization", revision: 0, enabled: true, pendingIntakeCount: 0, deliveryUnconfirmedCount: 0, updatedAt: null, updatedBy: null }, runs: [], steps: [], truncated: false }; }
const route = (segments: string[] = []) => ({ params: Promise.resolve({ segments }) });
const request = (method = "GET", headers: Record<string, string> = {}) => new Request("https://platform.fixture/api/v1/pipeline-console", {
  method, headers: { [BOARD_SCOPE_HEADER]: scope, origin: "https://platform.fixture", "x-tenant-id": "forged", ...headers },
  body: method === "PUT" ? JSON.stringify({ revision: 0, enabled: false, requestKey: "fixture-change" }) : undefined,
});
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe("pipeline console BFF", () => {
  it("forwards verified scope and credentials, returns no-store validated owner evidence", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(evidence())); vi.stubGlobal("fetch", fetcher);
    const response = await GET(request(), route());
    expect(response.status).toBe(200); expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toMatchObject({ scope, data: { runs: [] } });
    expect(fetcher.mock.calls[0][1].headers).toEqual({ "content-type": "application/json", authorization: "Bearer fixture-session", "x-tenant-id": "tenant-a", "x-expected-workspace-id": "workspace-a", "x-correlation-id": expect.any(String) });
  });
  it("rejects stale workspace, guest, API keys, and cross-origin control changes before forwarding", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    expect((await GET(request("GET", { [BOARD_SCOPE_HEADER]: "other" }), route())).status).toBe(409);
    expect((await PUT(request("PUT", { origin: "https://other.fixture" }), route(["workflow"]))).status).toBe(403);
    for (const patch of [{ profile: "guest" }, { via: "api-key" }]) {
      resolveActor.mockResolvedValue({ ...actor, ...patch }); expect((await GET(request(), route())).status).toBe(403);
    }
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("does not translate denied, malformed, or foreign evidence into zero runs", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ error: "denied" }, { status: 403 }))
      .mockResolvedValueOnce(Response.json({ ...evidence(), scope: { ...evidence().scope, workspaceId: "other" } }))
      .mockResolvedValueOnce(Response.json({})); vi.stubGlobal("fetch", fetcher);
    for (const status of [403, 503, 503]) expect((await GET(request(), route())).status).toBe(status);
  });
  it("passes only a bounded control acknowledgement; it does not claim a completed resume", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ accepted: true, revision: 1 })); vi.stubGlobal("fetch", fetcher);
    const response = await PUT(request("PUT"), route(["workflow"]));
    expect(response.status).toBe(200); expect(await response.json()).toEqual({ scope, accepted: true, revision: 1 });
    expect(fetcher).toHaveBeenCalledOnce();
    resolveActor.mockResolvedValue({ ...actor, profile: "member" }); expect((await PUT(request("PUT"), route(["workflow"]))).status).toBe(403);
  });
});
