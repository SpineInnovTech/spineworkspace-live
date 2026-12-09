import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential })); vi.mock("server-only", () => ({}));
import { GET } from "./route";
import { AGENT_RUNTIME_STATUS_VERSION } from "@spineworkspace/contracts";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const evidence = {
  version: AGENT_RUNTIME_STATUS_VERSION,
  service: "iw-agent-runtime",
  environment: "production",
  state: "degraded",
  observedAt: "2026-12-08T10:00:00.000Z",
  checks: [{ name: "PIPELINE", state: "unreachable" }],
};
const request = (search = "", scope = boardScopeKey(actor)) =>
  new Request(`https://platform.fixture/api/v1/runtime/status${search}`, { headers: { [BOARD_SCOPE_HEADER]: scope } });
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("relays the Gateway runtime health read with the session-derived scope", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(evidence)); vi.stubGlobal("fetch", fetch);
  const response = await GET(request()); expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: evidence });
  const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.fixture/api/v1/runtime/status");
  expect((init.headers as Record<string, string>)["x-expected-workspace-id"]).toBe(actor.workspaceId);
});
it("refuses queries and never fabricates healthy evidence from malformed or failed reads", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ ...evidence, state: "healthy" }))
    .mockResolvedValueOnce(Response.json({ error: "agent_runtime_unavailable" }, { status: 503 }));
  vi.stubGlobal("fetch", fetch);
  expect((await GET(request("?sync=manual"))).status).toBe(400);
  const invalid = await GET(request()); expect(invalid.status).toBe(503); expect(await invalid.json()).not.toHaveProperty("data");
  const unavailable = await GET(request()); expect(unavailable.status).toBe(503);
});
