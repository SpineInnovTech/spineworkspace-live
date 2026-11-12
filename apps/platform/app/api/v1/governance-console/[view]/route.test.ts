import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { governanceConsoleCounts } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));
import { GET, PUT } from "./route";
const actor = { userId: "actor", tenantId: "tenant", workspaceId: "workspace", profile: "admin", via: "session" };
const scope = boardScopeKey(actor);
const evidence = () => ({ version: "governance-console.v1", scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
  view: "audit", asOf: "2026-11-10T12:00:00Z", rows: [], truncated: false, counts: governanceConsoleCounts([]) });
const route = (view = "audit") => ({ params: Promise.resolve({ view }) });
const request = (method = "GET", headers: Record<string, string> = {}) => new Request("https://platform.fixture/api/v1/governance-console/audit", {
  method, headers: { [BOARD_SCOPE_HEADER]: scope, origin: "https://platform.fixture", "x-tenant-id": "forged", ...headers }, body: method === "PUT" ? "{}" : undefined,
});
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("uses verified credentials and scope and returns a safe no-store projection", async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json({ ...evidence(), ownerSecret: "hidden" })); vi.stubGlobal("fetch", fetcher);
  const response = await GET(request(), route()); expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store"); expect(await response.text()).not.toContain("hidden");
  expect(fetcher.mock.calls[0][1].headers).toEqual({ "content-type": "application/json", authorization: "Bearer fixture-session", "x-tenant-id": "tenant", "x-expected-workspace-id": "workspace", "x-correlation-id": expect.any(String) });
});
it("rejects missing credentials, wrong workspace, unsupported identities and cross-origin writes before forwarding", async () => {
  const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
  expect((await GET(request("GET", { [BOARD_SCOPE_HEADER]: "other" }), route())).status).toBe(409);
  expect((await PUT(request("PUT", { origin: "https://foreign.fixture" }), route("policies"))).status).toBe(403);
  for (const patch of [{ profile: "member" }, { via: "api-key" }]) {
    resolveActor.mockResolvedValue({ ...actor, ...patch }); expect((await GET(request(), route())).status).toBe(403);
  }
  resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue(null);
  expect((await GET(request(), route())).status).toBe(401); expect(fetcher).not.toHaveBeenCalled();
});
it("does not turn denied, wrong-principal or malformed evidence into an empty successful result", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({}, { status: 403 }))
    .mockResolvedValueOnce(Response.json({ ...evidence(), scope: { ...evidence().scope, principalId: "other" } })).mockResolvedValueOnce(Response.json({})); vi.stubGlobal("fetch", fetcher);
  for (const status of [403, 503, 503]) expect((await GET(request(), route())).status).toBe(status);
});
it("returns only a policy write acknowledgement and requires a separate read for effective policy", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ accepted: true, policyId: "pol_fixture", version: "console-1", verified: true, policy: "private" })));
  expect(await (await PUT(request("PUT"), route("policies"))).json()).toEqual({ scope, accepted: true, policyId: "pol_fixture", version: "console-1" });
});
