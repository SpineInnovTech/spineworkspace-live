import { describe, expect, it, vi } from "vitest";
import { forwardMarketingContact } from "./marketing-contact-proxy";

const env = { SPINE_VERCEL_SERVICES: "1", GATEWAY_INTERNAL_URL: "http://gateway.internal" };
const request = (body = "{}", headers: Record<string, string> = {}) => new Request("https://preview.example/api/marketing/contact", {
  method: "POST", headers: { "content-type": "application/json", ...headers }, body,
});

describe("same-deployment marketing contact", () => {
  it("uses only the private runtime binding and preserves validation failures without forwarding credentials", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ error: "name_required" }, { status: 400 }));
    const response = await forwardMarketingContact(request("{}", { cookie: "private=secret", authorization: "Bearer private" }), { env, fetcher });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "name_required" });
    expect(fetcher.mock.calls[0][0].href).toBe("http://gateway.internal/api/v1/public/contact");
    expect(fetcher.mock.calls[0][1]).toMatchObject({ method: "POST", body: "{}", redirect: "manual", headers: { "content-type": "application/json" } });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it.each([
    [{}, request(), 404],
    [{ SPINE_VERCEL_SERVICES: "1" }, request(), 503],
    [env, request("{}", { origin: "https://other.example" }), 403],
    [env, request("{}", { "content-type": "text/plain" }), 415],
    [env, request("not-json"), 400],
    [env, request("[]"), 400],
    [env, request("x".repeat(65_537)), 413],
  ])("rejects requests before reaching the contact service", async (testEnv, input, status) => {
    const fetcher = vi.fn();
    expect((await forwardMarketingContact(input, { env: testEnv, fetcher })).status).toBe(status);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("keeps accepted and rate-limited responses distinct and strips upstream cookies", async () => {
    for (const status of [201, 429]) {
      const fetcher = vi.fn().mockResolvedValue(Response.json(status === 201 ? { success: true, id: "fixture" } : { error: "rate_limited" }, {
        status, headers: { "retry-after": "30", "set-cookie": "must-not-forward=1" },
      }));
      const response = await forwardMarketingContact(request(), { env, fetcher });
      expect(response.status).toBe(status);
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(response.headers.get("retry-after")).toBe("30");
    }
  });

  it("preserves a service binding's private path prefix", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ error: "name_required" }, { status: 400 }));
    await forwardMarketingContact(request(), { env: { ...env, GATEWAY_INTERNAL_URL: "https://private.example/services/gateway" }, fetcher });
    expect(fetcher.mock.calls[0][0].href).toBe("https://private.example/services/gateway/api/v1/public/contact");
  });

  it.each([
    ["http://localhost:3000", "localhost:3000", "http", { NODE_ENV: "development" }],
    ["https://account-success.spineworkspace.com", "account-success.spineworkspace.com", "https", { NODE_ENV: "production" }],
    ["https://spine-review.vercel.app", "spine-review.vercel.app", "https", { NODE_ENV: "production", VERCEL_URL: "spine-review.vercel.app" }],
  ])("accepts owned public ingress despite the internal service URL: %s", async (origin, host, protocol, deployment) => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ error: "name_required" }, { status: 400 }));
    const input = new Request("http://localhost:33845/api/marketing/contact", {
      method: "POST", body: "{}", headers: { "content-type": "application/json", origin,
        host: "[::1]:33845", "x-forwarded-host": host, "x-forwarded-proto": protocol },
    });
    expect((await forwardMarketingContact(input, { env: { ...env, ...deployment }, fetcher })).status).toBe(400);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["https://attacker.example", "attacker.example", "https", {}],
    ["https://unconfigured.vercel.app", "unconfigured.vercel.app", "https", { VERCEL_URL: "spine-review.vercel.app" }],
    ["https://spineworkspace.com", "attacker.example", "https", {}],
    ["https://spineworkspace.com", "spineworkspace.com, attacker.example", "https", {}],
    ["https://spineworkspace.com", "spineworkspace.com", "http", {}],
    ["http://spineworkspace.com", "spineworkspace.com", "http", {}],
    ["http://localhost:3000", "localhost:3000", "http", { NODE_ENV: "production" }],
  ])("rejects cross-origin or forged forwarding context: %s %s", async (origin, host, protocol, deployment) => {
    const fetcher = vi.fn();
    const input = new Request("http://localhost:33845/api/marketing/contact", {
      method: "POST", body: "{}", headers: { "content-type": "application/json", origin,
        "x-forwarded-host": host, "x-forwarded-proto": protocol },
    });
    expect((await forwardMarketingContact(input, { env: { ...env, ...deployment }, fetcher })).status).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not treat an HTML proxy page or network failure as acceptance", async () => {
    const html = vi.fn().mockResolvedValue(new Response("<html>login</html>", { headers: { "content-type": "text/html" } }));
    expect((await forwardMarketingContact(request(), { env, fetcher: html })).status).toBe(502);
    const unavailable = vi.fn().mockRejectedValue(new Error("offline"));
    expect((await forwardMarketingContact(request(), { env, fetcher: unavailable })).status).toBe(503);
  });
});
