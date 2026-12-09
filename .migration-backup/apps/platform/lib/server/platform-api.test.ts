import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential, gatewayBase, changeAuthorityRequired } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  gatewayBase: vi.fn(),
  changeAuthorityRequired: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  resolveActor,
  getGatewaySessionCredential,
  changeAuthorityRequired,
  CHANGE_AUTHORITY_MESSAGE: "Requires an organization owner or admin",
}));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));

import {
  CORRELATION_HEADER,
  callPlatform,
  correlationIdFor,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
} from "./platform-api";

const actor = { tenantId: "tenant", workspaceId: "workspace", userId: "person", profile: "member", via: "session" };
const scope = { tenantId: "tenant", workspaceId: "workspace", userId: "person", profile: "member" as const };
const connection = { base: "https://gateway.test", authorization: "Bearer verified-session" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function request(headers: Record<string, string> = {}, method = "GET") {
  return new Request("https://platform.test/api/v1/example", { method, headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(actor), ...headers } });
}

beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
  changeAuthorityRequired.mockResolvedValue(false);
});

describe("correlation", () => {
  it("mints one ID per request and keeps it for the whole request", () => {
    const input = request();
    const first = correlationIdFor(input);
    expect(first).toMatch(UUID);
    expect(correlationIdFor(input)).toBe(first);
    expect(correlationIdFor(request())).not.toBe(first);
  });

  it("reuses a caller's ID only in a log-safe shape", () => {
    expect(correlationIdFor(request({ [CORRELATION_HEADER]: "ui-7f3a9c21" }))).toBe("ui-7f3a9c21");
    for (const offered of ["short", "has space-12345", "x".repeat(200), "-leading-dash-123"]) {
      expect(correlationIdFor(request({ [CORRELATION_HEADER]: offered }))).toMatch(UUID);
    }
  });

  it("puts the ID and no-store on every reply, and a code on every failure", async () => {
    const input = request();
    const ok = platformReply(input, { fine: true });
    expect(ok.headers.get("cache-control")).toBe("private, no-store");
    expect(ok.headers.get(CORRELATION_HEADER)).toBe(correlationIdFor(input));
    const failure = platformFailure(input, { status: 409, error: "Refresh.", code: "integration_workspace_changed" });
    expect(failure.status).toBe(409);
    expect(await failure.json()).toEqual({ error: "Refresh.", code: "integration_workspace_changed" });
    expect(failure.headers.get(CORRELATION_HEADER)).toBe(correlationIdFor(input));
  });
});

describe("rejectCrossOrigin", () => {
  it("accepts a same-origin mutation and refuses any other", () => {
    expect(rejectCrossOrigin(request({ origin: "https://platform.test" }, "POST"))).toBeNull();
    expect(rejectCrossOrigin(request({ origin: "https://other.test" }, "POST"))).toEqual({
      status: 403, error: "Request origin was rejected.", code: "origin_rejected",
    });
    expect(rejectCrossOrigin(request({}, "POST"))?.code).toBe("origin_rejected");
  });
});

describe("requirePlatformScope", () => {
  const messages = { signIn: "Sign in to continue." };

  it("returns the verified scope, never the browser's", async () => {
    const result = await requirePlatformScope(request({ "x-tenant-id": "someone-else" }), messages);
    expect(result).toEqual({ ok: true, value: scope });
  });

  it("refuses without a verified session", async () => {
    resolveActor.mockResolvedValue(null);
    expect(await requirePlatformScope(request(), messages)).toEqual({
      ok: false, failure: { status: 401, error: "Sign in to continue.", code: "sign_in_required" },
    });
  });

  it("refuses a member's change with the one change-authority answer", async () => {
    resolveActor.mockResolvedValue(null);
    changeAuthorityRequired.mockResolvedValue(true);
    const change = request({}, "POST");
    const result = await requirePlatformScope(change, messages);
    expect(result).toMatchObject({
      ok: false,
      failure: { status: 403, error: "change_authority_required", code: "change_authority_required", message: "Requires an organization owner or admin" },
    });
    if (!result.ok) {
      const response = platformFailure(change, result.failure);
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        error: "change_authority_required",
        code: "change_authority_required",
        message: "Requires an organization owner or admin",
      });
    }
  });

  it.each([
    ["an API key", { ...actor, via: "api-key" }],
    ["a guest", { ...actor, profile: "guest" }],
    ["a session without a workspace", { ...actor, workspaceId: undefined }],
  ])("refuses %s", async (_label, caller) => {
    resolveActor.mockResolvedValue(caller);
    const result = await requirePlatformScope(request(), { ...messages, forbidden: "Not for you." });
    expect(result).toEqual({ ok: false, failure: { status: 403, error: "Not for you.", code: "workspace_session_required" } });
  });

  it("refuses a stale or missing Board scope", async () => {
    for (const input of [request({ [BOARD_SCOPE_HEADER]: "stale" }), new Request("https://platform.test/x")]) {
      const result = await requirePlatformScope(input, messages);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.failure).toMatchObject({ status: 409, code: "integration_workspace_changed" });
    }
  });
});

describe("openPlatformConnection", () => {
  const unavailable = { error: "Unavailable.", code: "example_unavailable" };

  it("fails closed without a Gateway ingress", async () => {
    gatewayBase.mockReturnValue(null);
    vi.stubEnv("GATEWAY_URL", "");
    expect(await openPlatformConnection(request(), unavailable)).toEqual({ ok: false, failure: { status: 503, ...unavailable } });
    expect(getGatewaySessionCredential).not.toHaveBeenCalled();
  });

  it("requires the session credential", async () => {
    getGatewaySessionCredential.mockResolvedValue(null);
    expect(await openPlatformConnection(request(), unavailable)).toEqual({
      ok: false, failure: { status: 401, error: "Sign in again to continue.", code: "product_session_required" },
    });
  });

  it("returns the ingress and a bearer credential", async () => {
    expect(await openPlatformConnection(request(), unavailable)).toEqual({ ok: true, value: connection });
  });
});

describe("callPlatform", () => {
  it("sends only server-derived scope, the credential and the correlation ID", async () => {
    const fetcher = vi.fn(async () => Response.json({}));
    vi.stubGlobal("fetch", fetcher);
    const input = request({ [CORRELATION_HEADER]: "ui-7f3a9c21", "x-tenant-id": "someone-else" });
    await callPlatform(input, scope, connection, { method: "POST", path: "/api/v1/example/item", body: "{}", timeoutMs: 1_000 });
    expect(fetcher).toHaveBeenCalledWith("https://gateway.test/api/v1/example/item", expect.objectContaining({
      method: "POST",
      body: "{}",
      cache: "no-store",
      redirect: "manual",
      headers: {
        authorization: "Bearer verified-session",
        "content-type": "application/json",
        "x-tenant-id": "tenant",
        "x-expected-workspace-id": "workspace",
        [CORRELATION_HEADER]: "ui-7f3a9c21",
      },
    }));
    vi.unstubAllGlobals();
  });

  it("can omit content-type and ask for JSON", async () => {
    const fetcher = vi.fn(async () => Response.json({}));
    vi.stubGlobal("fetch", fetcher);
    await callPlatform(request(), scope, connection, { method: "GET", path: "/api/v1/example", timeoutMs: 1_000, json: false, accept: true });
    const init = (fetcher.mock.calls[0] as unknown as [string, RequestInit])[1];
    const headers = init.headers as Record<string, string>;
    expect(headers["content-type"]).toBeUndefined();
    expect(headers.accept).toBe("application/json");
    expect(init).not.toHaveProperty("body");
    vi.unstubAllGlobals();
  });

  it.each(["/internal/connect/jobs", "/api/v1/../internal", "/api/v1//x", "https://elsewhere.test/api/v1/x", "/api/v1/x#frag"])(
    "refuses a path outside the public API: %s",
    (path) => {
      expect(() => callPlatform(request(), scope, connection, { method: "GET", path, timeoutMs: 1_000 })).toThrow("platform_path_invalid");
    }
  );

  it("allows .. inside a query value", async () => {
    const fetcher = vi.fn(async () => Response.json({}));
    vi.stubGlobal("fetch", fetcher);
    const path = "/api/v1/knowledge/search?q=renewal...&limit=20";
    await callPlatform(request(), scope, connection, { method: "GET", path, timeoutMs: 1_000, json: false });
    expect(fetcher).toHaveBeenCalledWith(`https://gateway.test${path}`, expect.any(Object));
    vi.unstubAllGlobals();
  });
});
