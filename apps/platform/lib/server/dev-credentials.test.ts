import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { DEV_SEED, devCredentialsEnabled, verifyDevCredentials } from "./dev-credentials";

/**
 * The committed dev seed is only acceptable because it cannot authenticate a deployed console. These assertions are the
 * contract: the documented defaults work outside production, wrong input never returns an identity, and a production
 * process refuses to read the seed at all rather than quietly accepting it.
 */
describe("development seed credential", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it("ships the documented defaults", () => {
    expect(DEV_SEED.email).toBe("admin@domain.com");
    expect(DEV_SEED.password).toBe("admin@123");
    expect(DEV_SEED.profile).toBe("admin");
    expect(DEV_SEED.tenantId).toBe("spineworkspace");
  });

  it("accepts the documented pair, case-insensitively on the email", () => {
    expect(verifyDevCredentials("admin@domain.com", "admin@123")?.email).toBe("admin@domain.com");
    expect(verifyDevCredentials("ADMIN@Domain.com", "admin@123")?.email).toBe("admin@domain.com");
  });

  it("rejects anything else, including near-misses", () => {
    expect(verifyDevCredentials("admin@domain.com", "admin@124")).toBeNull();
    expect(verifyDevCredentials("admin@domain.com", "admin@12")).toBeNull();
    expect(verifyDevCredentials("admin@domain.com", "")).toBeNull();
    expect(verifyDevCredentials("someone@domain.com", "admin@123")).toBeNull();
  });

  it("refuses to be read in production", () => {
    const previous = process.env.NODE_ENV;
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    try {
      expect(() => devCredentialsEnabled()).toThrow(/production/i);
      expect(() => verifyDevCredentials("admin@domain.com", "admin@123")).toThrow(/production/i);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = previous;
    }
  });

  it("allows a machine to override the committed pair", async () => {
    process.env.SPINE_DEV_ADMIN_EMAIL = "dev@localhost";
    process.env.SPINE_DEV_ADMIN_PASSWORD = "local-only";

    vi.resetModules();
    const reloaded = await import("./dev-credentials");
    expect(reloaded.DEV_SEED.email).toBe("dev@localhost");
    expect(reloaded.verifyDevCredentials("dev@localhost", "local-only")?.email).toBe("dev@localhost");
    expect(reloaded.verifyDevCredentials("admin@domain.com", "admin@123")).toBeNull();
  });
});
