import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  configuredGatewayOrigin,
  createProjectionCanvasFetcher,
  createProjectionCanvasHttpBinding,
  GATEWAY_BINDING_ORIGIN,
  resolveGatewayFetcher,
  resolveProjectionCanvasBinding,
} from "./gateway-transport";

const cloudflare = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: cloudflare.read }));
const contextKey = Symbol.for("__cloudflare-context__");

beforeEach(() => {
  for (const key of ["VERCEL", "SPINE_VERCEL_SERVICES", "GATEWAY_INTERNAL_URL", "NEXT_PHASE"]) vi.stubEnv(key, undefined);
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.spineworkspace.com");
});
afterEach(() => {
  delete (globalThis as Record<symbol, unknown>)[contextKey];
  vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks();
});

describe("Vercel private Gateway transport", () => {
  it.each(["VERCEL", "SPINE_VERCEL_SERVICES"])("fails closed when %s has no private binding, even for an explicit public target", async (flag) => {
    vi.stubEnv(flag, "1");
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect(configuredGatewayOrigin("https://gateway.spineworkspace.com")).toBeNull();
    const response = await (await resolveGatewayFetcher())("https://gateway.spineworkspace.com/api/v1/auth/me");
    expect(response.status).toBe(503);
    expect(network).not.toHaveBeenCalled();
    expect(cloudflare.read).not.toHaveBeenCalled();
  });

  it.each(["not a URL", "ftp://private.service", "https://user:password@private.service", "https://private.service?secret=1", "https://private.service#fragment"])("rejects an invalid binding without a public fallback: %s", async (url) => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", url);
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect(configuredGatewayOrigin()).toBeNull();
    expect((await (await resolveGatewayFetcher())(`${GATEWAY_BINDING_ORIGIN}/api/v1/auth/me`)).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });

  it("reads the binding at request time and does not consume it during the production build", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/prefix");
    expect(configuredGatewayOrigin()).toBe("http://gateway.private:8080");
    vi.stubEnv("GATEWAY_INTERNAL_URL", "https://another.private/service");
    expect(configuredGatewayOrigin()).toBe("https://another.private");
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    expect(configuredGatewayOrigin()).toBeNull();
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect((await (await resolveGatewayFetcher())(`${GATEWAY_BINDING_ORIGIN}/api/v1/auth/me`)).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });

  it("uses the private service prefix and retains a Request's method, body, headers and query", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/_services/gateway/");
    const oldBinding = vi.fn();
    (globalThis as Record<symbol, unknown>)[contextKey] = { env: { GATEWAY: { fetch: oldBinding } } };
    const network = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(input).toBeInstanceOf(Request);
      const forwarded = input as Request;
      expect(forwarded.url).toBe("http://gateway.private:8080/_services/gateway/api/v1/work?limit=3");
      expect(forwarded.method).toBe("PATCH");
      expect(forwarded.headers.get("authorization")).toBe("Bearer real-user-session");
      expect(forwarded.headers.get("x-tenant-id")).toBe("verified-tenant");
      expect(await forwarded.json()).toEqual({ status: "open" });
      expect(init?.redirect).toBe("manual");
      return Response.json({ ok: true });
    });
    vi.stubGlobal("fetch", network);
    const fetcher = await resolveGatewayFetcher(undefined, { tenantSelection: false });
    await fetcher(new Request("https://gateway.spineworkspace.com/api/v1/work?limit=3", {
      method: "PATCH", headers: { authorization: "Bearer real-user-session", "x-tenant-id": "verified-tenant" },
      body: JSON.stringify({ status: "open" }),
    }));
    expect(network).toHaveBeenCalledOnce();
    expect(oldBinding).not.toHaveBeenCalled();
    expect(cloudflare.read).not.toHaveBeenCalled();
  });

  it.each(["personal", "team", "organization"] as const)("preserves %s canvas scope and sends identity only in headers", async (scope) => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "https://gateway.private/internal");
    const network = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("https://gateway.private/internal/api/v1/workspace/canvas");
      expect(new Headers(init?.headers).get("authorization")).toBe("Bearer actual-user-session");
      expect(new Headers(init?.headers).get("x-tenant-id")).toBe("requested-tenant");
      expect(new Headers(init?.headers).get("x-request-origin")).toBe("https://app.spineworkspace.com");
      expect(new Headers(init?.headers).get("x-correlation-id")).toBe("trace");
      expect(JSON.parse(String(init?.body))).toEqual({ op: "canvas", canvas: {
        viewPath: "dashboard", projectionId: "account-success", scope: { scope, ...(scope === "team" ? { teamId: "team-a" } : {}) },
      } });
      return Response.json({ status: 200, body: { activeScope: scope } });
    });
    vi.stubGlobal("fetch", network);
    const canvas = await resolveProjectionCanvasBinding();
    expect(await canvas?.query({ op: "canvas", bearerToken: "actual-user-session", requestedTenantId: "requested-tenant",
      requestOrigin: "https://app.spineworkspace.com", correlationId: "trace",
      canvas: { viewPath: "dashboard", projectionId: "account-success", scope: { scope, ...(scope === "team" ? { teamId: "team-a" } : {}) } },
    })).toEqual({ status: 200, body: { activeScope: scope } });
  });

  it("preserves authenticated Request inputs through context and projection adapters", async () => {
    const query = vi.fn(async () => ({ status: 200, body: { ok: true } }));
    const fallback = vi.fn();
    const fetcher = createProjectionCanvasFetcher({ query }, fallback);
    await fetcher(new Request(`${GATEWAY_BINDING_ORIGIN}/api/v1/context:fetch`, {
      method: "POST", headers: { authorization: "Bearer session", "x-tenant-id": "tenant", origin: "https://app.spineworkspace.com" },
      body: JSON.stringify({ entityId: "account-a" }),
    }));
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ op: "context", bearerToken: "session",
      requestedTenantId: "tenant", requestOrigin: "https://app.spineworkspace.com", body: { entityId: "account-a" } }));
    await fetcher(new Request(`${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile?view=dashboard`, {
      headers: { authorization: "Bearer old-session" },
    }), { headers: { authorization: "Bearer renewed-session" } });
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ op: "projections", bearerToken: "renewed-session", path: "/profile?view=dashboard" }));
    expect(fallback).not.toHaveBeenCalled();
  });

  it.each([403, 503])("preserves an HTTP %s without retrying an unscoped/public path", async (status) => {
    const fetcher = vi.fn(async () => Response.json({ error: "denied_or_unavailable" }, { status }));
    expect(await createProjectionCanvasHttpBinding(fetcher).query({ op: "canvas", bearerToken: "session" }))
      .toEqual({ status, body: { error: "denied_or_unavailable" } });
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("rejects malformed success envelopes and missing sessions", async () => {
    const fetcher = vi.fn(async () => Response.json({ payload: { activeScope: "organization" } }));
    const canvas = createProjectionCanvasHttpBinding(fetcher);
    expect((await canvas.query({ op: "canvas", bearerToken: "session" })).status).toBe(502);
    expect((await canvas.query({ op: "canvas", bearerToken: "" })).status).toBe(401);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("unwraps a governed HTTP denial using the same contract as the RPC binding", async () => {
    const fetcher = vi.fn(async () => Response.json({ status: 403, body: { error: "scope_denied" } }, { status: 403 }));
    expect(await createProjectionCanvasHttpBinding(fetcher).query({ op: "canvas", bearerToken: "session" }))
      .toEqual({ status: 403, body: { error: "scope_denied" } });
  });

  it("preserves middleware domain hints while an explicit projection keeps precedence", async () => {
    const query = vi.fn(async () => ({ status: 200, body: {} }));
    const fetcher = createProjectionCanvasFetcher({ query }, vi.fn());
    await fetcher(`${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile?view=dashboard`, {
      headers: { authorization: "Bearer session", "x-spine-domain": "account-success" },
    });
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ path: "/profile?view=dashboard&domain=account-success" }));
    await fetcher(`${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile?projection=support`, {
      headers: { authorization: "Bearer session", "x-spine-domain": "account-success" },
    });
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ path: "/profile?projection=support" }));
  });
});
