import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));
import { GET, PUT } from "./route";
const actor = {
    userId: "actor-a",
    tenantId: "tenant-a",
    workspaceId: "workspace-a",
    profile: "member",
    via: "session",
  },
  scope = boardScopeKey(actor);
const command = {
  requestKey: "11111111-1111-4111-8111-111111111111",
  expectedRevision: "a".repeat(64),
  domainId: "sales",
  role: "viewer",
};
const expected = {
  tenantId: actor.tenantId,
  workspaceId: actor.workspaceId,
  principalId: actor.userId,
};
const route = { params: Promise.resolve({ segments: ["member-b"] }) };
const request = (body?: unknown, headers: Record<string, string> = {}) =>
  new Request("https://platform.fixture/api/v1/domain-roles/member-b", {
    method: body ? "PUT" : "GET",
    headers: {
      origin: "https://platform.fixture",
      "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: scope,
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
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
it("requires same origin, current browser identity, exact selected workspace and JSON", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect((await PUT(request(command, { origin: "https://foreign.fixture" }), route)).status).toBe(
    403
  );
  expect((await PUT(request(command, { "content-type": "text/plain" }), route)).status).toBe(415);
  expect((await GET(request(undefined, { [BOARD_SCOPE_HEADER]: "old" }), route)).status).toBe(409);
  resolveActor.mockResolvedValue({ ...actor, via: "api-key" });
  expect((await GET(request(), route)).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});
it("forwards the exact command with verified session scope and accepts only matching acknowledgement", async () => {
  const ack = {
    scope: expected,
    memberId: "member-b",
    domainId: "sales",
    role: "viewer",
    decisionId: "decision-a",
  };
  const fetch = vi.fn().mockResolvedValue(Response.json(ack));
  vi.stubGlobal("fetch", fetch);
  expect(await (await PUT(request(command), route)).json()).toEqual({
    scope,
    acknowledgement: ack,
  });
  expect(fetch.mock.calls[0][1].headers).toMatchObject({
    authorization: "Bearer fixture-session",
    "x-tenant-id": actor.tenantId,
    "x-expected-workspace-id": actor.workspaceId,
  });
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(command);
  fetch.mockResolvedValue(Response.json({ ...ack, memberId: "foreign" }));
  expect((await PUT(request(command), route)).status).toBe(503);
});
it("does not invent a successful domain listing when owner read is unavailable", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 503 })));
  const response = await GET(request(), route);
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "domain_roles_unavailable" });
});

it("encodes canonical membership IDs once for reads and writes and validates decoded acknowledgements", async () => {
  const memberId = "mem:tenant-a:actor-b";
  const canonicalRoute = { params: Promise.resolve({ segments: [memberId] }) };
  const member = { id: memberId, principalId: "actor-b", name: "Member", membershipRole: "member" };
  const evidence = {
    version: "domain-roles.v1", appliesTo: "organization", scope: expected,
    observedAt: new Date().toISOString(), canManage: true, members: [member], truncated: false,
    target: { ...member, revision: command.expectedRevision }, domains: [],
  };
  const ack = { scope: expected, memberId, domainId: command.domainId, role: command.role, decisionId: "decision-a" };
  const fetch = vi.fn().mockResolvedValueOnce(Response.json(evidence)).mockResolvedValueOnce(Response.json(ack));
  vi.stubGlobal("fetch", fetch);
  expect(await (await GET(request(), canonicalRoute)).json()).toEqual({ scope, data: evidence });
  expect(await (await PUT(request(command), canonicalRoute)).json()).toEqual({ scope, acknowledgement: ack });
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    "https://gateway.fixture/api/v1/access/domain-roles/mem%3Atenant-a%3Aactor-b",
    "https://gateway.fixture/api/v1/access/domain-roles/mem%3Atenant-a%3Aactor-b",
  ]);
});
it.each(["member/other", "..", "member%3Aother", "member?x=1", "member#x", "member\\other", "member\nother", "x".repeat(241)])(
  "rejects invalid decoded membership segment %j without contacting the owner", async (id) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const response = await PUT(request(command), { params: Promise.resolve({ segments: [id] }) });
    expect(response.status).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  }
);
