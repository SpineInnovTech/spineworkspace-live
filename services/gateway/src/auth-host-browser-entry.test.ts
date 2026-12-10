import { afterEach, describe, expect, it, vi } from "vitest";
import gateway from "./index";

afterEach(() => vi.unstubAllGlobals());

const context = { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;
const deployment = (test = false) => {
  const suffix = test ? "test.spineworkspace.com" : "spineworkspace.com";
  return {
    ENVIRONMENT: test ? "test" : "prod",
    OAUTH_ISSUER: `https://auth.${suffix}`,
    OAUTH_RESOURCE: `https://mcp.${suffix}`,
    CLERK_ISSUER: "https://clerk.spineworkspace.com",
    MCP_EXTERNAL_OAUTH_ENABLED: "true",
    MCP_OAUTH_REQUIRED: "true",
    GATEWAY_CONNECTOR_AUTH_SECRET: "routing-test-only",
    ALLOWED_ORIGINS: "https://spineworkspace.com",
    TENANT_RATE_LIMITER: { limit: async () => ({ success: true }) },
    RATE_LIMITS: { get: vi.fn(async () => "0"), put: vi.fn(async () => undefined) },
    MCP_CONNECTOR: { fetch: vi.fn(async () => Response.json({ forwarded: true })) },
  } as any;
};

const securityHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

describe("Gateway One Auth browser entry", () => {
  it.each([false, true])("sends sign-in to Clerk with a registered return target (TEST=%s)", async (test) => {
    const env = deployment(test);
    const suffix = test ? "test.spineworkspace.com" : "spineworkspace.com";
    const response = await gateway.fetch(
      new Request(`${env.OAUTH_ISSUER}/sign-in?redirect_url=${encodeURIComponent(`https://cs.${suffix}/workspace/my-work?view=work`)}`),
      env,
      context,
    );
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location")!);
    expect(location.origin).toBe("https://clerk.spineworkspace.com");
    expect(location.pathname).toBe("/sign-in");
    const callback = new URL(location.searchParams.get("redirect_url")!);
    expect(callback.origin).toBe(env.OAUTH_ISSUER);
    expect(callback.pathname).toBe("/callback");
    expect(callback.searchParams.get("redirect_url")).toBe(`https://cs.${suffix}/workspace/my-work?view=work`);
    for (const [key, value] of Object.entries(securityHeaders)) {
      expect(response.headers.get(key)).toBe(value);
    }
  });

  it("sends sign-up through the same safe callback", async () => {
    const env = deployment();
    const response = await gateway.fetch(new Request(`${env.OAUTH_ISSUER}/signup?next=https%3A%2F%2Fevil.example%2F`), env, context);
    const location = new URL(response.headers.get("location")!);
    expect(location.pathname).toBe("/sign-up");
    const callback = new URL(location.searchParams.get("redirect_url")!);
    expect(callback.searchParams.get("redirect_url")).toBe("https://cs.spineworkspace.com/");
  });

  it("keeps unknown auth host paths closed with all One Auth security headers", async () => {
    const env = deployment();
    const response = await gateway.fetch(new Request(`${env.OAUTH_ISSUER}/anything-else`), env, context);
    expect(response.status).toBe(404);
    for (const [key, value] of Object.entries(securityHeaders)) {
      expect(response.headers.get(key)).toBe(value);
    }
  });

  it("still serves OAuth discovery from the auth host", async () => {
    const env = deployment();
    const response = await gateway.fetch(
      new Request(`${env.OAUTH_ISSUER}/.well-known/oauth-authorization-server`), env, context,
    );
    expect(response.status).toBe(200);
    const body = await response.json() as { issuer: string };
    expect(body.issuer).toBe(env.OAUTH_ISSUER);
  });
});
