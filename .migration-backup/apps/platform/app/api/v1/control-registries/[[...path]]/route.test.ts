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
    workspaceId: "ws",
    userId: "operator",
    profile: "admin",
    via: "session",
  },
  scope = boardScopeKey(actor);
const expected = { tenantId: "ops", workspaceId: "ws", principalId: "operator" };
const snapshot = {
  version: "registry-snapshot.v1",
  scope: expected,
  compiled: {
    owner: "configuration-compiler",
    authority: "compiled",
    environment: "test",
    envConfigSha: "a".repeat(64),
    effectiveConfigSha: "b".repeat(64),
    compilerVersion: "fixture",
    layers: [],
    definitions: [],
  },
  runtime: {
    owner: "integration-management",
    sourceHash: "c".repeat(64),
    semantics: [],
    tools: [],
    routes: [],
    bindings: [],
    assets: [],
  },
  checks: [],
};
const evidence = {
  version: "registry-console.v1",
  scope: expected,
  authority: {
    role: "operator",
    grantedAt: "2026-01-01T00:00:00Z",
    grantedBy: "admin",
    expiresAt: null,
  },
  snapshot,
  snapshotHash: "d".repeat(64),
  observedAt: "2026-11-11T00:00:00Z",
  reviews: [],
  truncated: false,
};
const route = (path: string[] = []) => ({ params: Promise.resolve({ path }) });
const req = (body?: unknown, headers: Record<string, string> = {}, path = "") =>
  new Request(`https://platform.fixture/api/v1/control-registries${path}`, {
    method: body ? "POST" : "GET",
    headers: { [BOARD_SCOPE_HEADER]: scope, origin: "https://platform.fixture", ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
const command = () => ({
  requestKey: crypto.randomUUID(),
  snapshotHash: "d".repeat(64),
  verdict: "reviewed",
  reason: "Inspected exact metadata",
});
beforeEach(() => {
  mocks.actor.mockResolvedValue(actor);
  mocks.credential.mockResolvedValue("fixture-verified-credential");
  mocks.base.mockReturnValue("https://gateway.fixture");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(evidence))
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it("forwards only verified exact workspace and projects valid owner evidence", async () => {
  const result = await GET(
    req(undefined, { "x-actor-id": "forged", "x-tenant-id": "forged" }),
    route()
  );
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({ scope, data: evidence });
  const headers = new Headers(vi.mocked(fetch).mock.calls[0][1]?.headers);
  expect(headers.get("authorization")).toBe("Bearer fixture-verified-credential");
  expect(headers.get("x-tenant-id")).toBe("ops");
  expect(headers.get("x-expected-workspace-id")).toBe("ws");
  expect(headers.has("x-actor-id")).toBe(false);
});
it("rejects missing credentials, wrong scope and member before upstream access", async () => {
  expect((await GET(req(undefined, { [BOARD_SCOPE_HEADER]: "stale" }), route())).status).toBe(409);
  mocks.credential.mockResolvedValue(null);
  expect((await GET(req(), route())).status).toBe(401);
  mocks.actor.mockResolvedValue({ ...actor, profile: "member" });
  expect((await GET(req(), route())).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});
it("requires same-origin review and rejects caller evidence fields", async () => {
  expect((await POST(req(command(), { origin: "https://foreign.fixture" }), route())).status).toBe(
    403
  );
  expect((await POST(req({ ...command(), evidence: { trusted: true } }), route())).status).toBe(
    400
  );
  expect(fetch).not.toHaveBeenCalled();
});
it("bounds oversized and stalled review streams without forwarding", async () => {
  const invoke = (body: BodyInit) =>
    POST(
      new Request("https://platform.fixture/api/v1/control-registries", {
        method: "POST",
        body,
        headers: { [BOARD_SCOPE_HEADER]: scope, origin: "https://platform.fixture" },
        duplex: "half",
      } as RequestInit),
      route()
    );
  expect((await invoke(" ".repeat(16_385))).status).toBe(413);
  const cancel = vi.fn(() => new Promise<void>(() => {}));
  expect((await invoke(new ReadableStream({ cancel }))).status).toBe(400);
  expect(cancel).toHaveBeenCalledOnce();
  expect(fetch).not.toHaveBeenCalled();
});
it("rejects foreign-scope or secret-bearing unexpected response properties", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ ...evidence, scope: { ...expected, workspaceId: "other" } })
  );
  expect((await GET(req(), route())).status).toBe(503);
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ ...evidence, private_token: "fixture-secret" })
  );
  const response = await GET(req(), route());
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("fixture-secret");
});
it("keeps immutable review acknowledgement separate from independently scoped receipt GET", async () => {
  const body = command();
  vi.mocked(fetch).mockResolvedValue(
    Response.json({
      accepted: true,
      reviewId: "pcr_11111111-1111-4111-8111-111111111111",
      requestKey: body.requestKey,
    })
  );
  expect((await POST(req(body), route())).status).toBe(200);
  vi.mocked(fetch).mockResolvedValue(
    Response.json({
      version: "registry-reviews.v1",
      scope: expected,
      authority: evidence.authority,
      records: [
        {
          id: "pcr_11111111-1111-4111-8111-111111111111",
          ...body,
          actorId: "operator",
          createdAt: "2026-11-11T00:00:00Z",
          evidence: {
            snapshotHash: body.snapshotHash,
            compiledHash: "b".repeat(64),
            runtimeHash: "c".repeat(64),
            validationHash: "d".repeat(64),
            observedAt: "2026-11-11T00:00:00Z",
            environment: "test",
            attentionCount: 0,
          },
        },
      ],
      truncated: false,
    })
  );
  expect(
    (
      await GET(
        req(undefined, {}, `/reviews/${body.requestKey}`),
        route(["reviews", body.requestKey])
      )
    ).status
  ).toBe(200);
  expect(vi.mocked(fetch).mock.calls[1][0]).toBe(
    `https://gateway.fixture/api/v1/control-registries/reviews/${body.requestKey}`
  );
});
