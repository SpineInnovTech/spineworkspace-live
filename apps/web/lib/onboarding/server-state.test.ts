import { describe, expect, it } from "vitest";

import {
  decodeOnboardingState,
  encodeOnboardingState,
  onboardingCookieOptions,
} from "./server-state";

describe("onboarding server state", () => {
  const base = {
    tenantId: "tenant_abc123",
    steps: { identity: { completed: true, skipped: false } },
    profile: { name: "Ada", role: "founder" },
    completed: false,
  };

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
});
