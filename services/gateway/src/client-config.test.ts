import { describe, it, expect } from "vitest";
import {
  buildClientConfigResponse,
  isClientConfigPath,
  type ClientConfigEnv,
} from "./platform-catalog";

const ORIGIN = "https://gateway.integratewise.ai";

interface ClientConfigBody {
  apiBaseUrl: string;
  auth: {
    provider: string;
    descopeProjectId: string | null;
    clerkPublishableKey: string | null;
  };
  profile: string;
  contractVersion: string;
}

const readBody = async (res: Response): Promise<ClientConfigBody> =>
  (await res.json()) as ClientConfigBody;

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
    const body = await readBody(res);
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
    const body = await readBody(res);
    expect(body.apiBaseUrl).toBe(ORIGIN);
    expect(body.auth.provider).toBe("clerk");
    expect(body.auth.clerkPublishableKey).toBe("pk_test_123");
    expect(body.profile).toBe("customer-zero");
  });

  it("NEVER emits a secret, even if secret-looking values are passed in", async () => {
    // ClientConfigEnv has no secret fields, so these keys cannot be passed
    // without a cast. The cast is the point: it proves the runtime output
    // cannot carry them through even when the env object does.
    const envWithSecrets = {
      DESCOPE_PROJECT_ID: "P2abc",
      DESCOPE_MANAGEMENT_KEY: "MGMT_SECRET_VALUE",
      CLERK_SECRET_KEY: "sk_live_SECRET",
      FORTRESS_DATABASE_URL: "postgres://user:pw@neon/db",
    } as unknown as ClientConfigEnv;

    const res = buildClientConfigResponse(envWithSecrets, ORIGIN);
    const raw = await res.clone().text();
    expect(raw).not.toContain("MGMT_SECRET_VALUE");
    expect(raw).not.toContain("sk_live_SECRET");
    expect(raw).not.toContain("postgres://");
    expect(raw).not.toContain("password");
  });
});
