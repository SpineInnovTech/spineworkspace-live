import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  gatewayBase: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));
import { GET, POST } from "./route";
const actor = {
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  userId: "admin-a",
  via: "session",
  profile: "admin",
};
const snapshot = () => ({
  version: "mcp-inventory.v1",
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId },
  discoveryConfigured: true,
  execution: "dynamic_endpoint_adapter_unavailable",
  items: [],
});
const route = (path: string[] = []) => ({ params: Promise.resolve({ path }) });
function request(path = "", mutation = false, headers: Record<string, string> = {}) {
  return new Request(`https://platform.example.com/api/v1/mcp-inventory${path}`, {
    method: mutation ? "POST" : "GET",
    headers: {
      origin: "https://platform.example.com",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    ...(mutation ? { body: JSON.stringify({ revision: 0 }) } : {}),
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("fixture-session");
  gatewayBase.mockReturnValue("https://gateway.example.com");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(snapshot()))
  );
});
afterEach(() => vi.unstubAllGlobals());
it("forwards verified credentials and expected workspace and returns private scoped data", async () => {
  const response = await GET(request(), route());
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: snapshot() });
  expect(fetch).toHaveBeenCalledWith(
    "https://gateway.example.com/api/v1/mcp-inventory",
    expect.objectContaining({
      redirect: "manual",
      cache: "no-store",
      headers: expect.objectContaining({
        authorization: "Bearer fixture-session",
        "x-expected-workspace-id": "workspace-a",
      }),
    })
  );
});
it.each([null, { ...actor, via: "api-key" }, { ...actor, workspaceId: undefined }])(
  "denies missing or unsupported identity %j",
  async (value) => {
    resolveActor.mockResolvedValue(value);
    expect((await GET(request(), route())).status).toBe(value ? 403 : 401);
    expect(fetch).not.toHaveBeenCalled();
  }
);
it("rejects cross-origin and stale-scope requests before upstream calls", async () => {
  expect(
    (
      await POST(
        request("/server-a/discover", true, { origin: "https://evil.example.com" }),
        route(["server-a", "discover"])
      )
    ).status
  ).toBe(403);
  expect((await GET(request("", false, { [BOARD_SCOPE_HEADER]: "other" }), route())).status).toBe(
    409
  );
  expect(fetch).not.toHaveBeenCalled();
});
it("allows readers to inspect only, requiring administrator for actions", async () => {
  resolveActor.mockResolvedValue({ ...actor, profile: "member" });
  expect((await GET(request(), route())).status).toBe(200);
  expect(
    (await POST(request("/server-a/discover", true), route(["server-a", "discover"]))).status
  ).toBe(403);
});
it.each(["tenantId", "workspaceId"])("denies mismatched %s owner readback", async (key) => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ ...snapshot(), scope: { ...snapshot().scope, [key]: "other" } })
  );
  expect((await GET(request(), route())).status).toBe(502);
});
it("accepts a mutation only as pending independent readback", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ scope: snapshot().scope, readbackRequired: true }, { status: 202 })
  );
  expect(
    await (await POST(request("/server-a/discover", true), route(["server-a", "discover"]))).json()
  ).toEqual({ scope: boardScopeKey(actor), readbackRequired: true });
});
it("refuses an unscoped mutation acknowledgement", async () => {
  vi.mocked(fetch).mockResolvedValue(Response.json({ readbackRequired: true }));
  expect(
    (await POST(request("/server-a/discover", true), route(["server-a", "discover"]))).status
  ).toBe(502);
});
it("does not proxy arbitrary methods or paths", async () => {
  expect(
    (await POST(request("/server-a/invoke", true), route(["server-a", "invoke"]))).status
  ).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
it("sanitizes unknown upstream errors", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ error: "raw credential-bearing upstream details" }, { status: 500 })
  );
  const response = await GET(request(), route());
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "mcp_operation_unconfirmed" });
});
