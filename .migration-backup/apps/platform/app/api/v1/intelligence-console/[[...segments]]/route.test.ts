import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_WORKSPACE_INTELLIGENCE_POLICY } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential })); vi.mock("server-only", () => ({}));
import { GET, PUT, POST } from "./route";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const evidence = { version: "intelligence-console.v1", scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId }, observedAt: "2026-11-10T12:00:00Z", control: { revision: 0, updatedAt: null, updatedBy: null, policy: DEFAULT_WORKSPACE_INTELLIGENCE_POLICY }, catalogState: "loaded", routes: [], routesTruncated: false, memoryProvider: { id: "supermemory", configured: false, scope: "tenant_workspace_user", canonicalAuthority: false }, previews: [] };
const route = (segments: string[] = []) => ({ params: Promise.resolve({ segments }) });
const request = (method = "GET", scope = boardScopeKey(actor), origin = "https://platform.fixture") => new Request("https://platform.fixture/api/v1/intelligence-console", { method, headers: { [BOARD_SCOPE_HEADER]: scope, origin, "x-tenant-id": "forged" }, body: method === "GET" ? undefined : "{}" });
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("forwards the verified session and independently validates owner evidence", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(evidence)); vi.stubGlobal("fetch", fetch);
  const response = await GET(request(), route()); expect(response.status).toBe(200); expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: evidence });
  expect(fetch.mock.calls[0][1].headers["x-tenant-id"]).toBe(actor.tenantId); expect(fetch.mock.calls[0][1].headers["x-expected-workspace-id"]).toBe(actor.workspaceId);
});
it("rejects stale scope, cross-origin writes and unauthorized settings before upstream access", async () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch); expect((await GET(request("GET", "stale"), route())).status).toBe(409);
  expect((await PUT(request("PUT"), route(["policy"]))).status).toBe(403); expect((await POST(request("POST", boardScopeKey(actor), "https://foreign.fixture"), route(["previews"]))).status).toBe(403);
  resolveActor.mockResolvedValue({ ...actor, via: "api-key" }); expect((await GET(request(), route())).status).toBe(403); expect(fetch).not.toHaveBeenCalled();
});
it("rejects foreign owner results and malformed mutation acknowledgements", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ ...evidence, scope: { ...evidence.scope, workspaceId: "other" } })).mockResolvedValueOnce(Response.json({ accepted: true, id: "invented" })));
  expect((await GET(request(), route())).status).toBe(503); expect((await POST(request("POST"), route(["previews"]))).status).toBe(503);
});
