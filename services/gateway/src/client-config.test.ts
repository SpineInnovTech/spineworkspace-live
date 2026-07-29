import { describe, it, expect } from "vitest";
import { buildClientConfigResponse, isClientConfigPath } from "./platform-catalog";

const ORIGIN = "https://gateway.integratewise.ai";

describe("client-config bootstrap endpoint", () => {
  it("matches only the client-config path", () => {
    expect(isClientConfigPath("/api/v1/platform/client-config")).toBe(true);
    expect(isClientConfigPath("/api/v1/platform")).toBe(false);
    expect(isClientConfigPath("/config/mcp-server")).toBe(false);
  });

  it("returns public-safe values and uses PLATFORM_API_BASE_URL when present", async () => {
    const res = buildClientConfigResponse(
      {
        PLATFORM_API_BASE_URL: "https://gateway.integratewise.ai",
        DESCOPE_PROJECT_ID: "P2abc",
        ENVIRONMENT: "prod",
      },
      ORIGIN
    );
    const body = await res.json();
    expect(body.apiBaseUrl).toBe("https://gateway.integratewise.ai");
    expect(body.auth.provider).toBe("descope");
    expect(body.auth.descopeProjectId).toBe("P2abc");
    expect(body.auth.clerkPublishableKey).toBeNull();
    expect(body.profile).toBe("external");
    expect(body.contractVersion).toBe("1.0");
  });

  it("falls back to origin and infers clerk when a publishable key is present", async () => {
    const res = buildClientConfigResponse(
      { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_123", ENVIRONMENT: "test" },
      ORIGIN
    );
    const body = await res.json();
    expect(body.apiBaseUrl).toBe(ORIGIN);
    expect(body.auth.provider).toBe("clerk");
    expect(body.auth.clerkPublishableKey).toBe("pk_test_123");
    expect(body.profile).toBe("customer-zero");
  });

  it("NEVER emits a secret, even if secret-looking values are passed in", async () => {
    // TypeScript would reject these keys on ClientConfigEnv; cast to prove the
    // runtime output cannot carry them through regardless.
    const res = buildClientConfigResponse(
      {
        DESCOPE_PROJECT_ID: "P2abc",
        // @ts-expect-error — secrets are not part of ClientConfigEnv
        DESCOPE_MANAGEMENT_KEY: "MGMT_SECRET_VALUE",
        // @ts-expect-error — secrets are not part of ClientConfigEnv
        CLERK_SECRET_KEY: "sk_live_SECRET",
        // @ts-expect-error — secrets are not part of ClientConfigEnv
        FORTRESS_DATABASE_URL: "postgres://user:pw@neon/db",
      },
      ORIGIN
    );
    const raw = await res.clone().text();
    expect(raw).not.toContain("MGMT_SECRET_VALUE");
    expect(raw).not.toContain("sk_live_SECRET");
    expect(raw).not.toContain("postgres://");
    expect(raw).not.toContain("password");
  });
});
