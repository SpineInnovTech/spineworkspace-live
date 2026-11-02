import { describe, expect, it, vi } from "vitest";
import { createGatewayBridge, gatewayOrigin, previewWriteAllowed, previewWritesBlocked } from "./index";

const deployed = (env: "production" | "preview") => () => ({ VERCEL_ENV: env, NODE_ENV: "production" });

describe("private Vercel Gateway transport", () => {
  it("preserves the API request and verified-user inputs, not spoofed authority headers", async () => {
    const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response('{"ok":true}', {
      status: 202, headers: { "content-type": "application/json", "connection": "x-private-hop", "x-private-hop": "remove", "content-encoding": "gzip", "content-length": "200" },
    }));
    const app = createGatewayBridge({ origin: () => "https://gateway.example", runtimeEnv: deployed("production"), fetch: upstream });
    const response = await app.request("https://binding.internal/api/v1/workspace/canvas?limit=2", {
      method: "POST", body: '{"canvas":{"scope":{"scope":"team"}}}', headers: {
        authorization: "Bearer user-token", "content-type": "application/json", "x-tenant-id": "requested-tenant",
        "x-request-origin": "https://app.example", "x-user-id": "forged-user", "x-user-role": "owner",
        "x-internal-auth": "forged", "cf-worker": "forged", cookie: "private-cookie=value",
      },
    });
    expect(response.status).toBe(202);
    const [request, init] = upstream.mock.calls[0];
    expect(request).toBeInstanceOf(Request);
    const forwarded = request as Request;
    expect(forwarded.url).toBe("https://gateway.example/api/v1/workspace/canvas?limit=2");
    expect(forwarded.method).toBe("POST");
    expect(await forwarded.text()).toBe('{"canvas":{"scope":{"scope":"team"}}}');
    expect(forwarded.headers.get("authorization")).toBe("Bearer user-token");
    expect(forwarded.headers.get("x-tenant-id")).toBe("requested-tenant");
    for (const key of ["x-user-id", "x-user-role", "x-internal-auth", "cf-worker", "cookie"]) {
      expect(forwarded.headers.has(key)).toBe(false);
    }
    expect(init?.redirect).toBe("manual");
    expect(response.headers.get("x-private-hop")).toBeNull();
    expect(response.headers.get("content-encoding")).toBeNull();
    expect(response.headers.get("content-length")).toBeNull();
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("does not invent credentials, hide upstream rejection, or follow redirects", async () => {
    const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("denied", { status: 401 }));
    const app = createGatewayBridge({ origin: () => "https://gateway.example", fetch: upstream });
    const response = await app.request("/api/v1/auth/me");
    expect(response.status).toBe(401);
    expect((upstream.mock.calls[0][0] as Request).headers.has("authorization")).toBe(false);
    upstream.mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: "https://other.example" } }));
    expect((await app.request("/api/v1/auth/me")).status).toBe(302);
    expect(upstream.mock.calls[1][1]?.redirect).toBe("manual");
  });

  it("fails closed on missing configuration and exposes no catch-all website", async () => {
    const upstream = vi.fn<typeof fetch>();
    const app = createGatewayBridge({ origin: () => undefined, fetch: upstream });
    expect((await app.request("/api/v1/auth/me")).status).toBe(503);
    expect((await app.request("/admin")).status).toBe(404);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("only accepts a fixed HTTPS origin, with explicit loopback for local tests", () => {
    for (const value of ["https://user:secret@gateway.example", "https://gateway.example/path", "https://gateway.example?target=x", "http://gateway.example", "file:///tmp/x"]) {
      expect(gatewayOrigin(value, true)).toBeNull();
    }
    expect(gatewayOrigin("http://127.0.0.1:8786", false)).toBeNull();
    expect(gatewayOrigin("http://127.0.0.1:8786", true)?.origin).toBe("http://127.0.0.1:8786");
    expect(gatewayOrigin("https://gateway.example", false)?.origin).toBe("https://gateway.example");
  });

  it("returns a bounded generic error without leaking the upstream failure", async () => {
    const upstream = vi.fn<typeof fetch>().mockRejectedValue(new Error("private connection detail"));
    const response = await createGatewayBridge({ origin: () => "https://gateway.example", fetch: upstream }).request("/api/v1/auth/me");
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "gateway_unavailable" });
  });

  it("keeps an established event stream open and still propagates caller cancellation", async () => {
    vi.useFakeTimers();
    try {
      const caller = new AbortController();
      const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("data: ready\n\n", {
        headers: { "content-type": "text/event-stream" },
      }));
      const app = createGatewayBridge({ origin: () => "https://gateway.example", fetch: upstream });
      await app.request(new Request("https://binding.internal/api/v1/workbench/events/stream", { signal: caller.signal }));
      const signal = upstream.mock.calls[0][1]?.signal;
      await vi.advanceTimersByTimeAsync(30_000);
      expect(signal?.aborted).toBe(false);
      caller.abort();
      expect(signal?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
  describe("development-preview write guard", () => {
    const blockedWrites: Array<[string, string]> = [
      ["POST", "/api/v1/onboarding/workspace"],
      ["POST", "/api/v1/auth/signup"],
      ["PATCH", "/api/v1/auth/update"],
      ["POST", "/api/v1/auth/login/extra"],
      ["POST", "/api/v1/auth/unsafe-operation"],
      ["PUT", "/api/v1/spine/entities/1"],
      ["PATCH", "/api/v1/workspace/canvas"],
      ["DELETE", "/api/v1/spine/entities/1"],
      ["POST", "/api/v1/providers/connect"],
      ["POST", "/api/v1/govern/execute"],
      ["POST", "/api/v1/capability/execute"],
    ];

    it("identifies only a production-mode Vercel deployment as unguarded and fails closed otherwise", () => {
      expect(previewWritesBlocked({ VERCEL_ENV: "production", NODE_ENV: "production" })).toBe(false);
      expect(previewWritesBlocked({ VERCEL_ENV: "preview", NODE_ENV: "production" })).toBe(false);
      for (const env of [
        {},
        { NODE_ENV: "production" },
        { NODE_ENV: "development" },
        { VERCEL_ENV: "development", NODE_ENV: "development" },
        { VERCEL_ENV: "development", NODE_ENV: "production" },
        { VERCEL_ENV: "production", NODE_ENV: "development" },
        { VERCEL_ENV: "Production", NODE_ENV: "production" },
        { VERCEL_ENV: "", NODE_ENV: "production" },
      ]) {
        expect(previewWritesBlocked(env)).toBe(true);
      }
    });

    it("allows reads and session login, and nothing else", () => {
      for (const method of ["GET", "HEAD", "OPTIONS"]) expect(previewWriteAllowed(method, "/api/v1/spine/entities")).toBe(true);
      expect(previewWriteAllowed("POST", "/api/v1/auth/login")).toBe(true);
      expect(previewWriteAllowed("POST", "/api/v1/auth/login/")).toBe(true);
      for (const [method, path] of blockedWrites) expect(previewWriteAllowed(method, path)).toBe(false);
    });

    for (const [label, runtimeEnv] of [
      ["local v0 sandbox (vercel dev)", () => ({ VERCEL_ENV: "development", NODE_ENV: "development" })],
      ["unidentified runtime", () => ({})],
      ["production-mode build outside a Vercel deployment", () => ({ NODE_ENV: "production" })],
    ] as const) {
      it(`blocks writes before contacting the gateway in a ${label}`, async () => {
        const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("ok"));
        const app = createGatewayBridge({ origin: () => "https://gateway.spineworkspace.com", runtimeEnv, fetch: upstream });
        for (const [method, path] of blockedWrites) {
          const response = await app.request(path, { method, body: method === "DELETE" ? undefined : "{}" });
          expect(response.status).toBe(403);
          expect(response.headers.get("cache-control")).toBe("no-store");
          expect(await response.json()).toEqual({ error: "PREVIEW_WRITE_DISABLED" });
        }
        expect(upstream).not.toHaveBeenCalled();

        expect((await app.request("/api/v1/spine/entities?limit=1")).status).toBe(200);
        expect((await app.request("/api/v1/auth/login", { method: "POST", body: "{}" })).status).toBe(200);
        expect(upstream).toHaveBeenCalledTimes(2);
        expect((upstream.mock.calls[1][0] as Request).method).toBe("POST");
      });
    }

    it("uses the process environment by default, so a test runner is guarded", async () => {
      const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("ok"));
      const app = createGatewayBridge({ origin: () => "https://gateway.spineworkspace.com", fetch: upstream });
      expect((await app.request("/api/v1/onboarding/workspace", { method: "POST" })).status).toBe(403);
      expect(upstream).not.toHaveBeenCalled();
    });

    it("preserves write forwarding on production and preview deployments", async () => {
      for (const env of ["production", "preview"] as const) {
        const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("ok", { status: 201 }));
        const app = createGatewayBridge({ origin: () => "https://gateway.spineworkspace.com", runtimeEnv: deployed(env), fetch: upstream });
        for (const [method, path] of blockedWrites) {
          expect((await app.request(path, { method, body: method === "DELETE" ? undefined : "{}" })).status).toBe(201);
        }
        expect(upstream).toHaveBeenCalledTimes(blockedWrites.length);
      }
    });

    it("still reports missing configuration before the guard", async () => {
      const app = createGatewayBridge({ origin: () => undefined, runtimeEnv: () => ({}) });
      expect((await app.request("/api/v1/onboarding/workspace", { method: "POST" })).status).toBe(503);
    });
  });
});
