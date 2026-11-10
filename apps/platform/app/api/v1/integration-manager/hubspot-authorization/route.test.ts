import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const actor = {
  userId: "person-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "member",
  via: "session",
};

const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  gatewayBase: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));

import { GET, POST } from "./route";

function request(method = "GET", body?: unknown, origin = "https://platform.test") {
  return new Request("https://platform.test/api/v1/integration-manager/hubspot-authorization", {
    method,
    headers: {
      origin,
      authorization: "Bearer unverified-browser-token",
      "content-type": "application/json",
      "x-tenant-id": "forged-tenant",
      "x-user-id": "forged-person",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
});
afterEach(() => vi.unstubAllGlobals());

it("returns a private authorization state without leaking broker fields", async () => {
  const gateway = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({
      state: "authorized",
      brokerId: "private",
      accessToken: "private",
    })
  );
  vi.stubGlobal("fetch", gateway);
  const response = await GET(request());
  expect(await response.json()).toEqual({ state: "authorized" });
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  const [url, init] = gateway.mock.calls[0];
  expect(url).toBe("https://gateway.test/api/v1/managed-connection-intents/hubspot/authorization");
  const forwarded = new Headers(init.headers);
  expect(forwarded.get("authorization")).toBe("Bearer verified-session");
  expect(forwarded.get("x-tenant-id")).toBe("tenant-a");
  expect(forwarded.get("x-expected-workspace-id")).toBe("workspace-a");
  expect(forwarded.get("x-user-id")).toBeNull();
});

it("rejects a cross-origin request or injected identity before Gateway", async () => {
  const gateway = vi.fn();
  vi.stubGlobal("fetch", gateway);
  expect((await POST(request("POST", {}, "https://other.test"))).status).toBe(403);
  expect((await POST(request("POST", { subject: "another-user" }))).status).toBe(400);
  expect(gateway).not.toHaveBeenCalled();
});

it("recovers the public host only when the browser confirms same-origin", async () => {
  const gateway = vi.fn(async () =>
    Response.json({ token: "fixture-session", expiresAt: "2099-01-01T00:00:00Z" })
  );
  vi.stubGlobal("fetch", gateway);
  const submit = (site: string) =>
    POST(
      new Request("http://local-listener:3002/api/v1/integration-manager/hubspot-authorization", {
        method: "POST",
        body: "{}",
        headers: {
          origin: "https://platform.test",
          host: "platform.test",
          "sec-fetch-site": site,
          [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
        },
      })
    );
  expect((await submit("same-site")).status).toBe(403);
  expect((await submit("same-origin")).status).toBe(200);
  expect(gateway).toHaveBeenCalledOnce();
});

it("requires an interactive workspace session", async () => {
  resolveActor.mockResolvedValue({
    userId: "key:1",
    tenantId: "tenant-a",
    profile: "integrator",
    via: "api-key",
  });
  const gateway = vi.fn();
  vi.stubGlobal("fetch", gateway);
  expect((await GET(request())).status).toBe(403);
  expect(gateway).not.toHaveBeenCalled();
});

it.each(["userId", "tenantId", "workspaceId"])(
  "rejects a stale tab after %s changes before contacting Gateway",
  async (field) => {
    const gateway = vi.fn();
    vi.stubGlobal("fetch", gateway);
    resolveActor.mockResolvedValue({ ...actor, [field]: "new-selection" });
    expect((await GET(request())).status).toBe(409);
    expect((await POST(request("POST", {}))).status).toBe(409);
    expect(getGatewaySessionCredential).not.toHaveBeenCalled();
    expect(gateway).not.toHaveBeenCalled();
  }
);

it("requires displayed scope on both authorization reads and session creation", async () => {
  const gateway = vi.fn();
  vi.stubGlobal("fetch", gateway);
  for (const method of ["GET", "POST"]) {
    const input = request(method, method === "POST" ? {} : undefined);
    input.headers.delete(BOARD_SCOPE_HEADER);
    expect((await (method === "GET" ? GET(input) : POST(input))).status).toBe(409);
  }
  expect(gateway).not.toHaveBeenCalled();
});

it("preserves a safe retry time for an existing personal authorization window", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json(
        {
          error: "connection_authorization_in_progress",
          retryAt: "2099-01-01T00:00:00Z",
          token: "must-not-return",
        },
        { status: 409 }
      )
    )
  );
  const response = await POST(request("POST", {}));
  expect(response.status).toBe(409);
  const body = await response.json();
  expect(body.error).toContain("authorization window is already open");
  expect(body.error).toContain("2099");
  expect(JSON.stringify(body)).not.toContain("must-not-return");
});
