import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { personalMemoryRecordId } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const mocks = vi.hoisted(() => ({ actor: vi.fn(), credential: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  resolveActor: mocks.actor,
  getGatewaySessionCredential: mocks.credential,
}));
vi.mock("@/lib/server/board/upstream", () => ({
  gatewayBase: () => "https://gateway.fixture",
}));
import { GET, POST, DELETE } from "./route";
const actor = {
    userId: "actor",
    tenantId: "tenant",
    workspaceId: "workspace",
    profile: "member",
    via: "session",
  },
  scope = {
    tenantId: "tenant",
    workspaceId: "workspace",
    principalId: "actor",
  };
const command = {
  requestKey: "11111111-1111-4111-8111-111111111111",
  threadId: "22222222-2222-4222-8222-222222222222",
  title: "Note",
  content: "Human context",
};
const route = (id = "") => ({
  params: Promise.resolve({ segments: id ? [id] : [] }),
});
function request(method = "GET", body?: unknown, headers: Record<string, string> = {}) {
  return new Request("https://platform.test/api/v1/personal-continuity", {
    method,
    headers: {
      origin: "https://platform.test",
      "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
beforeEach(() => {
  mocks.actor.mockResolvedValue(actor);
  mocks.credential.mockResolvedValue("verified-fixture");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        version: "personal-continuity.v1",
        scope,
        observedAt: new Date().toISOString(),
        contextKey: "a".repeat(64),
        records: [],
        truncated: false,
        canonicalAuthority: false,
      })
    )
  );
});
afterEach(() => vi.unstubAllGlobals());
it("forwards only request-bound verified session, tenant and expected workspace", async () => {
  expect((await GET(request(), route())).status).toBe(200);
  expect(vi.mocked(fetch).mock.calls[0][1]?.headers).toEqual({
    authorization: "Bearer verified-fixture",
    "content-type": "application/json",
    "x-tenant-id": "tenant",
    "x-expected-workspace-id": "workspace",
  });
});
it("rejects absent session, missing credential, workspace change and cross-origin mutation before dispatch", async () => {
  mocks.actor.mockResolvedValue(null);
  expect((await GET(request(), route())).status).toBe(401);
  mocks.actor.mockResolvedValue(actor);
  mocks.credential.mockResolvedValue(null);
  expect((await GET(request(), route())).status).toBe(401);
  mocks.credential.mockResolvedValue("verified");
  expect(
    (await GET(request("GET", undefined, { [BOARD_SCOPE_HEADER]: "foreign" }), route())).status
  ).toBe(409);
  expect(
    (await POST(request("POST", command, { origin: "https://evil.test" }), route())).status
  ).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});
it("bounds input and rejects client authorship/scope; confirms exact derived record ID", async () => {
  expect((await POST(request("POST", { ...command, authorship: "ai" }), route())).status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
  const id = await personalMemoryRecordId(scope, command.requestKey);
  vi.mocked(fetch).mockResolvedValue(
    Response.json({
      version: "personal-continuity-command.v1",
      scope,
      commandId: `pmc_${id.slice(4)}`,
      recordId: id,
      operation: "save",
    })
  );
  expect((await POST(request("POST", command), route())).status).toBe(200);
  vi.mocked(fetch).mockResolvedValue(
    Response.json({
      version: "personal-continuity-command.v1",
      scope,
      commandId: `pmc_${id.slice(4)}`,
      recordId: `pmr_${"b".repeat(64)}`,
      operation: "save",
    })
  );
  expect((await POST(request("POST", command), route())).status).toBe(503);
});
it("rejects foreign evidence, opaque provider errors and unsupported delete targets", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({
      version: "personal-continuity.v1",
      scope: { ...scope, principalId: "other" },
    })
  );
  expect((await GET(request(), route())).status).toBe(503);
  expect(
    (await DELETE(request("DELETE", { requestKey: command.requestKey }), route("not-a-note")))
      .status
  ).toBe(404);
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ error: "internal private data" }, { status: 500 })
  );
  const response = await GET(request(), route());
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("private data");
});
