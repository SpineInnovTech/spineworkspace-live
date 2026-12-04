import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));
import { GET, POST } from "./route";
const actor = {
    userId: "actor-a",
    tenantId: "tenant-a",
    workspaceId: "workspace-a",
    profile: "member",
    via: "session",
  },
  scope = boardScopeKey(actor);
const expected = {
  tenantId: actor.tenantId,
  workspaceId: actor.workspaceId,
  principalId: actor.userId,
};
const data = {
  version: "access-grants.v1",
  kind: "continuity_consent",
  appliesTo: "organization",
  scope: expected,
  observedAt: "2026-11-10T12:00:00Z",
  records: [],
  truncated: false,
};
const route = (segments: string[] = []) => ({ params: Promise.resolve({ segments }) });
const request = (body?: unknown, headers: Record<string, string> = {}) =>
  new Request("https://platform.fixture/api/v1/access-grants", {
    method: body === undefined ? "GET" : "POST",
    headers: {
      origin: "https://platform.fixture",
      "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: scope,
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
beforeEach(() => {
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("fixture-session");
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("reads current own organization consent through Gateway and preserves no-store scope", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(data));
  vi.stubGlobal("fetch", fetch);
  const response = await GET(request(), route());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ scope, data });
  expect(fetch.mock.calls[0][1].headers).toEqual({
    "content-type": "application/json",
    authorization: "Bearer fixture-session",
    "x-tenant-id": actor.tenantId,
    "x-expected-workspace-id": actor.workspaceId,
    "x-correlation-id": expect.any(String),
  });
  expect(response.headers.get("x-correlation-id")).toEqual(fetch.mock.calls[0][1].headers["x-correlation-id"]);
});
it("requires current browser session, selected scope, same origin and JSON", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const command = { requestKey: crypto.randomUUID() };
  expect(
    (await POST(request(command, { origin: "https://other.fixture" }), route(["con_a", "revoke"])))
      .status
  ).toBe(403);
  expect(
    (await POST(request(command, { "content-type": "text/plain" }), route(["con_a", "revoke"])))
      .status
  ).toBe(415);
  expect((await GET(request(undefined, { [BOARD_SCOPE_HEADER]: "stale" }), route())).status).toBe(
    409
  );
  for (const patch of [{ via: "api-key" }, { profile: "guest" }]) {
    resolveActor.mockResolvedValue({ ...actor, ...patch });
    expect((await GET(request(), route())).status).toBe(403);
  }
  expect(fetch).not.toHaveBeenCalled();
});
it("returns only acknowledgement until a separate exact detail read, never synthetic success", async () => {
  const acknowledgement = { scope: expected, grantId: "con_a", revocationId: "con_revoked" },
    fetch = vi.fn().mockResolvedValue(Response.json(acknowledgement));
  vi.stubGlobal("fetch", fetch);
  const response = await POST(
    request({ requestKey: crypto.randomUUID() }),
    route(["con_a", "revoke"])
  );
  expect(await response.json()).toEqual({ scope, acknowledgement });
  expect(fetch).toHaveBeenCalledOnce();
  fetch.mockResolvedValue(Response.json({ ...acknowledgement, grantId: "other" }));
  expect(
    (await POST(request({ requestKey: crypto.randomUUID() }), route(["con_a", "revoke"]))).status
  ).toBe(503);
});
it("retains denied, malformed and foreign read states", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({}, { status: 403 }))
    .mockResolvedValueOnce(Response.json({ ...data, scope: { ...expected, workspaceId: "other" } }))
    .mockResolvedValueOnce(Response.json({}));
  vi.stubGlobal("fetch", fetch);
  for (const status of [403, 503, 503]) expect((await GET(request(), route())).status).toBe(status);
});
