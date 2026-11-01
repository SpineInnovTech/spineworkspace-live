import { afterEach, describe, expect, it, vi } from "vitest";

import { GatewayError, gatewayFetch, getAuthToken, resolveGatewayOrigin } from "./proxy";

const originalClerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

afterEach(() => {
  vi.unstubAllEnvs(); vi.unstubAllGlobals();
  if (originalClerkKey === undefined) delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  else process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = originalClerkKey;
});

describe("server Gateway authority", () => {
  it("requires an explicit server-only Gateway URL", () => {
    expect(resolveGatewayOrigin({})).toBeNull();
    expect(
      resolveGatewayOrigin({
        NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "ignored",
      })
    ).toBeNull();
  });

  it("accepts only a credential-free HTTPS origin", () => {
    expect(
      resolveGatewayOrigin({
        SPINEWORKSPACE_GATEWAY_URL: "https://gateway.spineworkspace.com",
      })
    ).toBe("https://gateway.spineworkspace.com");
    expect(
      resolveGatewayOrigin({ SPINEWORKSPACE_GATEWAY_URL: "https://user:secret@example.com" })
    ).toBeNull();
    expect(
      resolveGatewayOrigin({ SPINEWORKSPACE_GATEWAY_URL: "https://example.com/proxy" })
    ).toBeNull();
    expect(resolveGatewayOrigin({ SPINEWORKSPACE_GATEWAY_URL: "http://example.com" })).toBeNull();
  });

  it("permits HTTP only for an explicitly enabled loopback", () => {
    expect(
      resolveGatewayOrigin({
        SPINEWORKSPACE_GATEWAY_URL: "http://localhost:8787",
        SPINEWORKSPACE_ALLOW_INSECURE_LOOPBACK_GATEWAY: "true",
      })
    ).toBe("http://localhost:8787");
    expect(
      resolveGatewayOrigin({
        SPINEWORKSPACE_GATEWAY_URL: "http://gateway.internal",
        SPINEWORKSPACE_ALLOW_INSECURE_LOOPBACK_GATEWAY: "true",
      })
    ).toBeNull();
  });

  it("fails closed when One Access is not configured", async () => {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

    await expect(getAuthToken()).rejects.toMatchObject<Partial<GatewayError>>({ status: 503 });
  });

  it("uses the runtime private service for existing shared-proxy consumers", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/service");
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ data: [] }));
    vi.stubGlobal("fetch", network);
    await gatewayFetch("/api/v1/spine/accounts", { headers: { Authorization: "Bearer actual-user-session" }, query: { limit: 5 } });
    expect(String(network.mock.calls[0][0])).toBe("http://gateway.private:8080/service/api/v1/spine/accounts?limit=5");
    expect(new Headers(network.mock.calls[0][1]?.headers).get("authorization")).toBe("Bearer actual-user-session");
  });

  it("never falls back to the module's public URL when Vercel lacks its service binding", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", undefined);
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    await expect(gatewayFetch("/api/v1/spine/accounts")).rejects.toMatchObject({ status: 503 });
    expect(network).not.toHaveBeenCalled();
  });
});
