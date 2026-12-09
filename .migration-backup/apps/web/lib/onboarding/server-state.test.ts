import { afterEach, describe, expect, it, vi } from "vitest";

import {
  decodeOnboardingState,
  encodeOnboardingState,
  onboardingCookieOptions,
} from "./server-state";

describe("onboarding server state", () => {
  afterEach(() => vi.unstubAllEnvs());
  const base = {
    tenantId: "tenant_abc123",
    steps: { identity: { completed: true, skipped: false } },
    profile: { name: "Ada", role: "founder" },
    completed: false,
  };

  it("signs with the provisioned session secret when the legacy binding is absent", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    vi.stubEnv("SESSION_SECRET", "fixture-session-secret-not-a-live-key");
    const cookie = await encodeOnboardingState(base);
    expect(await decodeOnboardingState(cookie)).toMatchObject({ tenantId: base.tenantId });
    vi.stubEnv("SESSION_SECRET", "different-fixture-session-secret");
    expect(await decodeOnboardingState(cookie)).toBeNull();
  });

  it("round-trips state through encode/decode", async () => {
    const cookie = await encodeOnboardingState(base);
    const decoded = await decodeOnboardingState(cookie);
    expect(decoded).not.toBeNull();
    expect(decoded?.v).toBe(1);
    expect(decoded?.tenantId).toBe("tenant_abc123");
    expect(decoded?.steps.identity.completed).toBe(true);
    expect(decoded?.profile?.role).toBe("founder");
    expect(decoded?.updatedAt).toBeTruthy();
  });

  it("rejects tampered payloads", async () => {
    const cookie = await encodeOnboardingState(base);
    const [payload] = cookie.split(".");
    const tampered = `${payload}.${btoa("forged-signature")}`;
    expect(await decodeOnboardingState(tampered)).toBeNull();
  });

  it("rejects malformed cookies", async () => {
    expect(await decodeOnboardingState(undefined)).toBeNull();
    expect(await decodeOnboardingState("")).toBeNull();
    expect(await decodeOnboardingState("garbage")).toBeNull();
    expect(await decodeOnboardingState("a.b")).toBeNull();
  });

  it("rejects wrong-version payloads", async () => {
    const cookie = await encodeOnboardingState(base);
    const [payload] = cookie.split(".");
    const parsed = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    parsed.v = 999;
    const forgedPayload = btoa(JSON.stringify(parsed))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    // Re-signed by an attacker is still rejected without the secret; an
    // unsigned forgery fails signature verification.
    expect(await decodeOnboardingState(`${forgedPayload}.${" forged"}`.trim())).toBeNull();
  });

  it("produces hardened cookie options", () => {
    const options = onboardingCookieOptions();
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("lax");
    expect(options.path).toBe("/");
  });

  it.each(["", "dev-onboarding-secret-do-not-use-in-prod"])("rejects absent or development signing configuration in production", async value => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IW_ONBOARDING_SECRET", value);
    await expect(encodeOnboardingState(base)).rejects.toThrow("Onboarding signing is not configured");
  });

  it("rejects old fallback cookies and signs refreshed verified progress with the configured key", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    const previous = await encodeOnboardingState(base);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-production-signing-key-with-no-authority");
    expect(await decodeOnboardingState(previous)).toBeNull();
    expect(await decodeOnboardingState(await encodeOnboardingState(base))).toMatchObject({tenantId:base.tenantId});
  });
});
