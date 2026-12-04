import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, changeAuthorityRequired } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  changeAuthorityRequired: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({
  resolveActor,
  getGatewaySessionCredential,
  changeAuthorityRequired,
  CHANGE_AUTHORITY_MESSAGE: "Requires an organization owner or admin",
}));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase: () => "https://gateway.fixture" }));
vi.mock("server-only", () => ({}));
import { GET, POST } from "./route";
import { GET as DETAIL, DELETE } from "./[keyId]/route";
const actor = {
  userId: "actor-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  via: "session",
};
const scope = {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    principalId: actor.userId,
  },
  keyId = `key_${"a".repeat(64)}`,
  secret = `spk_${"a".repeat(64)}.${"b".repeat(64)}`;
const record = {
  id: keyId,
  name: "Reader",
  prefix: `spk_${"a".repeat(12)}`,
  permissions: ["workspace:read"],
  createdBy: actor.userId,
  createdAt: "2026-11-11T00:00:00Z",
  expiresAt: "2026-11-18T00:00:00Z",
  revokedAt: null,
  lastUsedAt: null,
  revision: 1,
  effective: true,
  status: "active",
  audit: { issued: "audit-issued", revoked: null },
};
const inventory = () => ({
  version: "api-keys.v1",
  scope,
  observedAt: "2026-11-11T00:00:00Z",
  truncated: false,
  records: [record],
});
const forward = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session-fixture");
  changeAuthorityRequired.mockResolvedValue(false);
  forward.mockImplementation(async () => Response.json(inventory()));
  vi.stubGlobal("fetch", forward);
});
afterEach(() => vi.unstubAllGlobals());
function request(method = "GET", headers: Record<string, string> = {}, body?: unknown) {
  return new Request("https://platform.fixture/api/v1/keys", {
    method,
    headers: {
      origin: "https://platform.fixture",
      "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
const command = {
    name: "Reader",
    permissions: ["workspace:read"],
    expiresInDays: 7,
    requestKey: "fixture-issue-001",
  },
  route = { params: Promise.resolve({ keyId }) };
it("never lets a read-only key manage or enumerate keys", async () => {
  resolveActor.mockResolvedValue({ ...actor, via: "api-key", scopes: ["gateway:read"] });
  expect((await GET(request())).status).toBe(403);
  expect((await POST(request("POST", {}, command))).status).toBe(403);
  expect(
    (
      await DELETE(
        request("DELETE", {}, { requestKey: "revoke-fixture", expectedRevision: 1 }),
        route
      )
    ).status
  ).toBe(403);
  expect(forward).not.toHaveBeenCalled();
});
it.each(["integrator", "member", "analyst", "guest"])(
  "requires a human admin profile, not %s",
  async (profile) => {
    resolveActor.mockResolvedValue({ ...actor, profile });
    expect((await GET(request())).status).toBe(403);
    expect(forward).not.toHaveBeenCalled();
  }
);
it("requires current identity and exact tenant/workspace presentation scope", async () => {
  expect((await GET(request("GET", { "x-tenant-id": "foreign" }))).status).toBe(403);
  expect((await GET(request("GET", { [BOARD_SCOPE_HEADER]: "stale" }))).status).toBe(409);
  resolveActor.mockResolvedValue(null);
  expect((await GET(request())).status).toBe(401);
  expect(forward).not.toHaveBeenCalled();
});
it("refuses a member's API-key change with the change-authority message", async () => {
  resolveActor.mockResolvedValue(null);
  changeAuthorityRequired.mockResolvedValue(true);
  const response = await POST(request("POST", {}, command));
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    error: "change_authority_required",
    message: "Requires an organization owner or admin",
  });
  expect(forward).not.toHaveBeenCalled();
});

it("forwards verified session and exact current workspace, never caller authority", async () => {
  const response = await GET(request("GET", { "x-user-id": "forged", "x-actor-role": "owner" }));
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  const [, options] = forward.mock.calls[0];
  expect(options.headers).toEqual({
    "content-type": "application/json",
    authorization: "Bearer verified-session-fixture",
    "x-tenant-id": "tenant-a",
    "x-expected-workspace-id": "workspace-a",
  });
  expect(options.redirect).toBe("manual");
});
it("returns secret only for verified issuance; list/detail are strict metadata responses", async () => {
  forward.mockResolvedValueOnce(
    Response.json({ scope, record, secret, replayed: false }, { status: 201 })
  );
  const issued = await POST(request("POST", {}, command));
  expect(issued.status).toBe(201);
  expect(await issued.json()).toMatchObject({ data: { secret } });
  const read = await DETAIL(request(), route);
  expect(read.status).toBe(200);
  expect(JSON.stringify(await read.json())).not.toContain(secret);
});
it("blocks cross-origin mutation and unsupported scopes before forwarding", async () => {
  expect(
    (await POST(request("POST", { origin: "https://attacker.fixture" }, command))).status
  ).toBe(403);
  expect((await POST(request("POST", {}, { ...command, permissions: ["admin"] }))).status).toBe(
    400
  );
  expect(forward).not.toHaveBeenCalled();
});
it("rejects cross-workspace, malformed, and secret-leaking inventory", async () => {
  for (const value of [
    { ...inventory(), scope: { ...scope, workspaceId: "other" } },
    { ...inventory(), records: [{ ...record, secret }] },
    { ...inventory(), records: [{ ...record, audit: { issued: null, revoked: null } }] },
  ]) {
    forward.mockResolvedValueOnce(Response.json(value));
    expect((await GET(request())).status).toBe(503);
  }
});
it("rejects false revocation success and exposes only independently readable revoked metadata", async () => {
  expect(
    (
      await DELETE(
        request("DELETE", {}, { requestKey: "revoke-fixture", expectedRevision: 1 }),
        route
      )
    ).status
  ).toBe(503);
  forward.mockResolvedValueOnce(
    Response.json({
      ...inventory(),
      records: [
        {
          ...record,
          revokedAt: "2026-11-11T02:00:00Z",
          revision: 2,
          effective: false,
          status: "revoked",
          audit: { issued: "audit-issued", revoked: "audit-revoked" },
        },
      ],
    })
  );
  expect(
    (
      await DELETE(
        request("DELETE", {}, { requestKey: "revoke-fixture", expectedRevision: 1 }),
        route
      )
    ).status
  ).toBe(200);
});
it("fails closed on owner outage without private diagnostics", async () => {
  forward.mockRejectedValue(new Error("private fixture detail"));
  const response = await GET(request());
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "api_keys_unavailable" });
});
