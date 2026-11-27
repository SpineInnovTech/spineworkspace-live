import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase: () => "https://gateway.fixture" }));
vi.mock("server-only", () => ({}));
import { POST } from "./route";

const actor = {
  userId: "actor-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  via: "session",
};
const KEY = "sk-or-v1-0123456789abcdef0123456789abcdef";
const connection = {
  credentialRef: `model-credential:openrouter:${"a".repeat(32)}`,
  providerId: "openrouter",
  keyHint: "sk-or-…cdef",
  source: "oauth_pkce",
  connectedAt: "2026-11-26T00:00:00.000Z",
};
const command = { code: "code-123", code_verifier: "v".repeat(43) };
const forward = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session-fixture");
  forward.mockImplementation(async () => Response.json({ data: connection }, { status: 201 }));
  vi.stubGlobal("fetch", forward);
});
afterEach(() => vi.unstubAllGlobals());

function request(headers: Record<string, string> = {}, body: unknown = command, url = "") {
  return new Request(`https://platform.fixture/api/v1/ai-models/openrouter/connect${url}`, {
    method: "POST",
    headers: {
      origin: "https://platform.fixture",
      "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

it("forwards the code to the Gateway and returns only the credential reference", async () => {
  const res = await POST(request());
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({
    scope: boardScopeKey(actor),
    data: {
      credentialRef: connection.credentialRef,
      providerId: "openrouter",
      keyHint: "sk-or-…cdef",
      connectedAt: connection.connectedAt,
    },
  });
  const [url, init] = forward.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.fixture/api/v1/model-credentials/openrouter/oauth");
  expect(JSON.parse(init.body as string)).toEqual(command);
  expect(init.headers).toMatchObject({
    authorization: "Bearer verified-session-fixture",
    "x-tenant-id": "tenant-a",
    "x-expected-workspace-id": "workspace-a",
  });
});

it("drops anything beyond the credential reference, including a leaked key", async () => {
  forward.mockImplementation(async () =>
    Response.json({ data: { ...connection, key: KEY, apiKey: KEY } }, { status: 201 })
  );
  const res = await POST(request());
  expect(res.status).toBe(201);
  expect(await res.text()).not.toContain(KEY);
});

it("rejects a Gateway reply that is not a credential reference", async () => {
  forward.mockImplementation(async () =>
    Response.json({ data: { ...connection, keyHint: KEY } }, { status: 201 })
  );
  const res = await POST(request());
  expect(res.status).toBe(503);
  expect(await res.text()).not.toContain(KEY);
});

it.each([
  ["cross-site origin", () => request({ origin: "https://evil.fixture" }), 403],
  ["non-admin profile", () => (resolveActor.mockResolvedValue({ ...actor, profile: "member" }), request()), 403],
  ["stale workspace scope", () => request({ [BOARD_SCOPE_HEADER]: "stale" }), 409],
  ["missing verifier", () => request({}, { code: "x" }), 400],
  ["query string", () => request({}, command, "?code=x"), 404],
])("rejects %s without contacting the Gateway", async (_label, make, status) => {
  const res = await POST(make());
  expect(res.status).toBe(status);
  expect(forward).not.toHaveBeenCalled();
});

it("surfaces a missing vault distinctly", async () => {
  forward.mockImplementation(async () =>
    Response.json({ error: "byok_vault_unavailable" }, { status: 503 })
  );
  const res = await POST(request());
  expect(res.status).toBe(503);
  expect(await res.json()).toEqual({ error: "byok_vault_unavailable" });
});
