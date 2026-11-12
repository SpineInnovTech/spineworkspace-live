import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const mocks = vi.hoisted(() => ({ actor: vi.fn(), credential: vi.fn(), base: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  resolveActor: mocks.actor,
  getGatewaySessionCredential: mocks.credential,
}));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase: mocks.base }));
import { GET, POST } from "./route";
const actor = {
    tenantId: "ops",
    workspaceId: "ops-workspace",
    userId: "operator",
    profile: "admin",
    via: "session",
  },
  scope = boardScopeKey(actor);
const evidence = {
  version: "control-console.v1",
  view: "access",
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
  observedAt: "2026-11-10T00:00:00Z",
  authority: {
    role: "operator",
    grantedAt: "2026-01-01T00:00:00Z",
    grantedBy: "reviewed-admin",
    expiresAt: null,
  },
  tenants: [],
  releases: [],
  incidents: [],
  events: [],
  truncated: false,
};
const req = (view = "access", body?: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://platform.fixture/api/v1/control-console/${view}`, {
    method: body ? "POST" : "GET",
    headers: { [BOARD_SCOPE_HEADER]: scope, origin: "https://platform.fixture", ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
const route = (view = "access") => ({ params: Promise.resolve({ view }) });
beforeEach(() => {
  mocks.actor.mockResolvedValue(actor);
  mocks.credential.mockResolvedValue("server-credential-fixture");
  mocks.base.mockReturnValue("https://gateway.fixture");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ ...evidence, secret: "private" }))
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it("forwards only verified session and exact scope, returning a credential-free projection", async () => {
  const response = await GET(req(), route());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ scope, data: evidence });
  const call = vi.mocked(fetch).mock.calls[0];
  expect(new Headers(call[1]?.headers).get("authorization")).toBe(
    "Bearer server-credential-fixture"
  );
  expect(new Headers(call[1]?.headers).get("x-expected-workspace-id")).toBe(actor.workspaceId);
});
it("rejects stale scope, absent session, and customer member access before forwarding", async () => {
  expect(
    (await GET(req("access", undefined, { [BOARD_SCOPE_HEADER]: "stale" }), route())).status
  ).toBe(409);
  mocks.actor.mockResolvedValue({ ...actor, profile: "member" });
  expect((await GET(req(), route())).status).toBe(403);
  mocks.actor.mockResolvedValue(null);
  expect((await GET(req(), route())).status).toBe(401);
  expect(fetch).not.toHaveBeenCalled();
});
it("requires same-origin writes and preserves actual operator denial", async () => {
  const body = {
    operation: "create_incident",
    tenantId: "customer-a",
    title: "Fixture",
    severity: "low",
    reason: "Fixture evidence",
    requestKey: crypto.randomUUID(),
  };
  expect(
    (await POST(req("incidents", body, { origin: "https://other.fixture" }), route("incidents")))
      .status
  ).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
  vi.mocked(fetch).mockResolvedValue(Response.json({ error: "owner-denied" }, { status: 403 }));
  expect((await POST(req("incidents", body), route("incidents"))).status).toBe(403);
});
it("rejects wrong-scope and malformed owner evidence", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ ...evidence, scope: { ...evidence.scope, principalId: "other" } })
  );
  expect((await GET(req(), route())).status).toBe(503);
  vi.mocked(fetch).mockResolvedValue(Response.json({}));
  expect((await GET(req(), route())).status).toBe(503);
});
