import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential })); vi.mock("server-only", () => ({}));
import { GET } from "./route";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const evidence = { version: "context-graph.v1", scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId }, observedAt: "2026-11-10T12:00:00Z", nodes: [], edges: [], truncated: false };
const request = (scope = boardScopeKey(actor)) => new Request("https://platform.fixture/api/v1/context-graph", { headers: { [BOARD_SCOPE_HEADER]: scope, "x-tenant-id": "forged" } });
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("forwards the session's workspace and independently validates exact owner scope", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(evidence)); vi.stubGlobal("fetch", fetch);
  const response = await GET(request()); expect(response.status).toBe(200); expect(response.headers.get("cache-control")).toContain("no-store"); expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: evidence });
  expect(fetch.mock.calls[0][1].headers).toEqual({ authorization: "Bearer fixture-session", "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId, "x-correlation-id": response.headers.get("x-correlation-id") });
});
it("refuses stale scope and non-session callers before owner access", async () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch); expect((await GET(request("stale"))).status).toBe(409);
  resolveActor.mockResolvedValue({ ...actor, via: "api-key" }); expect((await GET(request())).status).toBe(403); expect(fetch).not.toHaveBeenCalled();
});
it("returns unavailable for foreign or malformed owner results without fabricated empty nodes", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ ...evidence, scope: { ...evidence.scope, tenantId: "other" } })).mockResolvedValueOnce(Response.json({ nodes: [] })));
  for (let i = 0; i < 2; i++) { const response = await GET(request()); expect(response.status).toBe(503); expect(await response.json()).not.toHaveProperty("data"); }
});
