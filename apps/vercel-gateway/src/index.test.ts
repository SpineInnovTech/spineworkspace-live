import { describe, expect, it, vi } from "vitest";
import { createGatewayBridge, gatewayOrigin } from "./index";

describe("private Vercel Gateway transport", () => {
  it("preserves the API request and verified-user inputs, not spoofed authority headers", async () => {
    const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response('{"ok":true}', {
      status: 202, headers: { "content-type": "application/json", "connection": "x-private-hop", "x-private-hop": "remove", "content-encoding": "gzip", "content-length": "200" },
    }));
    const app = createGatewayBridge({ origin: () => "https://gateway.example", fetch: upstream });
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
  it("blocks local preview mutations before contacting the live gateway", async () => {
    const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("ok"));
    const app = createGatewayBridge({
      origin: () => "https://gateway.spineworkspace.com",
      previewReadOnly: () => true,
      fetch: upstream,
    });
    for (const [method, path] of [
      ["POST", "/api/v1/onboarding/workspace"],
      ["PUT", "/api/v1/spine/entities/1"],
      ["PATCH", "/api/v1/workspace/canvas"],
      ["DELETE", "/api/v1/spine/entities/1"],
      ["POST", "/api/v1/govern/execute"],
      ["POST", "/api/v1/auth/unsafe-operation"],
    ]) {
      const response = await app.request(path, { method });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({ error: "PREVIEW_WRITE_DISABLED" });
    }
    expect(upstream).not.toHaveBeenCalled();
    expect((await app.request("/api/v1/spine/entities?limit=1")).status).toBe(200);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it("preserves existing production forwarding when the preview guard is disabled", async () => {
    const upstream = vi.fn<typeof fetch>().mockResolvedValue(new Response("ok"));
    const app = createGatewayBridge({
      origin: () => "https://gateway.spineworkspace.com",
      previewReadOnly: () => false,
      fetch: upstream,
    });
    expect((await app.request("/api/v1/workspace/canvas", { method: "POST" })).status).toBe(200);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

});
