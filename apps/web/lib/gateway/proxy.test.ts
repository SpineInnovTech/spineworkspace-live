import { afterEach, describe, expect, it } from "vitest";

import { GatewayError, getAuthToken, resolveGatewayOrigin } from "./proxy";

const originalClerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

afterEach(() => {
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
});
