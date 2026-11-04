import { afterEach, describe, expect, it, vi } from "vitest";

import { GatewayError, gatewayFetch, getAuthToken, resolveGatewayOrigin } from "./proxy";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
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

  it("fails closed when the request carries no session credential", async () => {
    await expect(getAuthToken(new Headers())).rejects.toMatchObject<Partial<GatewayError>>({
      status: 401,
    });
  });

  it("resolves the bearer from an explicit Authorization header", async () => {
    await expect(
      getAuthToken(new Headers({ authorization: "Bearer explicit-token" }))
    ).resolves.toBe("explicit-token");
  });

  it("promotes the iw_session cookie to a bearer when no Authorization header is present", async () => {
    await expect(getAuthToken(new Headers({ cookie: "iw_session=cookie-token" }))).resolves.toBe(
      "cookie-token"
    );
  });

  it("uses the runtime private service for existing shared-proxy consumers", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/service");
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      Response.json({ data: [] })
    );
    vi.stubGlobal("fetch", network);
    await gatewayFetch("/api/v1/spine/accounts", {
      headers: { Authorization: "Bearer actual-user-session" },
      query: { limit: 5 },
    });
    expect(String(network.mock.calls[0][0])).toBe(
      "http://gateway.private:8080/service/api/v1/spine/accounts?limit=5"
    );
    expect(new Headers(network.mock.calls[0][1]?.headers).get("authorization")).toBe(
      "Bearer actual-user-session"
    );
  });

  it("never falls back to the module's public URL when Vercel lacks its service binding", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("GATEWAY_INTERNAL_URL", undefined);
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    await expect(gatewayFetch("/api/v1/spine/accounts")).rejects.toMatchObject({ status: 503 });
    expect(network).not.toHaveBeenCalled();
  });
});
