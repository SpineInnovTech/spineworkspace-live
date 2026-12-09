import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => ({ values: new Map<string, string>() }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (jar.values.has(name) ? { name, value: jar.values.get(name)! } : undefined) }),
}));

import {
  CONSOLE_CREDENTIAL_COOKIE,
  CONSOLE_RECENT_SIGN_IN_SECONDS,
  CONSOLE_SESSION_MAX_SECONDS,
  CONSOLE_STATE_COOKIE,
  consoleCookieOptions,
  credentialBinding,
  decodeConsoleState,
  encodeConsoleState,
  isChangeRequest,
  isRecentSignIn,
  readConsoleSession,
  type ConsoleSessionState,
} from "./console-session";

const NOW = 1_800_000_000;
const CREDENTIAL = "header.payload.signature";

async function state(overrides: Partial<ConsoleSessionState> = {}): Promise<ConsoleSessionState> {
  return {
    principalId: "person-a",
    tenantId: "tenant-a",
    credentialBinding: await credentialBinding(CREDENTIAL),
    signedInAt: NOW - 60,
    expiresAt: NOW - 60 + CONSOLE_SESSION_MAX_SECONDS,
    credentialExpiresAt: NOW + 600,
    ...overrides,
  };
}

beforeEach(() => {
  jar.values.clear();
  vi.stubEnv("SESSION_SECRET", "");
  vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "");
  vi.stubEnv("IW_ONBOARDING_SECRET", "console-test-secret-0123456789");
});
afterEach(() => vi.unstubAllEnvs());

describe("Console session state", () => {
  it("round-trips a signed state bound to its credential", async () => {
    const value = await encodeConsoleState(await state());
    expect(await decodeConsoleState(value, CREDENTIAL, NOW)).toMatchObject({ principalId: "person-a", tenantId: "tenant-a" });
    expect(await decodeConsoleState(value, `Bearer ${CREDENTIAL}`, NOW)).not.toBeNull();
  });

  it("refuses a state paired with any other credential", async () => {
    const value = await encodeConsoleState(await state());
    expect(await decodeConsoleState(value, "other.credential.value", NOW)).toBeNull();
  });

  it("refuses an altered payload or signature", async () => {
    const value = await encodeConsoleState(await state());
    const [payload, signature] = value.split(".");
    const forged = btoa(JSON.stringify({ ...(await state()), tenantId: "tenant-b" })).replace(/=+$/, "");
    expect(await decodeConsoleState(`${forged}.${signature}`, CREDENTIAL, NOW)).toBeNull();
    expect(await decodeConsoleState(`${payload}.${signature.slice(0, -2)}AA`, CREDENTIAL, NOW)).toBeNull();
    expect(await decodeConsoleState(`${value}.extra`, CREDENTIAL, NOW)).toBeNull();
  });

  it("ends at the absolute lifetime and when the credential expires", async () => {
    const value = await encodeConsoleState(await state());
    expect(await decodeConsoleState(value, CREDENTIAL, NOW - 60 + CONSOLE_SESSION_MAX_SECONDS)).toBeNull();
    expect(await decodeConsoleState(value, CREDENTIAL, NOW + 600)).toBeNull();
  });

  it("refuses a state that claims a longer lifetime than the Console allows", async () => {
    const value = await encodeConsoleState(await state({ expiresAt: NOW - 60 + CONSOLE_SESSION_MAX_SECONDS + 1 }));
    expect(await decodeConsoleState(value, CREDENTIAL, NOW)).toBeNull();
  });

  it("fails closed without a signing secret", async () => {
    const value = await encodeConsoleState(await state());
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    expect(await decodeConsoleState(value, CREDENTIAL, NOW)).toBeNull();
    await expect(encodeConsoleState(await state())).rejects.toThrow("console_session_unconfigured");
  });

  it("treats only a sign-in within 15 minutes as recent", async () => {
    expect(isRecentSignIn(await state({ signedInAt: NOW - CONSOLE_RECENT_SIGN_IN_SECONDS }), NOW)).toBe(true);
    expect(isRecentSignIn(await state({ signedInAt: NOW - CONSOLE_RECENT_SIGN_IN_SECONDS - 1 }), NOW)).toBe(false);
  });

  it("classifies changes by method", () => {
    expect(isChangeRequest(new Request("https://c.test/api", { method: "GET" }))).toBe(false);
    expect(isChangeRequest(new Request("https://c.test/api", { method: "HEAD" }))).toBe(false);
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      expect(isChangeRequest(new Request("https://c.test/api", { method }))).toBe(true);
    }
  });

  it("uses host-only, strict, http-only cookies", () => {
    vi.stubEnv("NODE_ENV", "production");
    const options = consoleCookieOptions(300);
    expect(options).toEqual({ httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 300 });
    expect(options).not.toHaveProperty("domain");
  });

  it("uses the provisioned session secret when no legacy secret is configured", async () => {
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    vi.stubEnv("SESSION_SECRET", "session-secret-test-only-0123456789");
    const encoded = await encodeConsoleState(await state());
    expect(await decodeConsoleState(encoded, CREDENTIAL, NOW)).not.toBeNull();
    vi.stubEnv("SESSION_SECRET", "a-different-test-secret-0123456789");
    expect(await decodeConsoleState(encoded, CREDENTIAL, NOW)).toBeNull();
  });

  it("scopes cookies to the mounted Console without sharing them with Workspace", () => {
    vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "/platform-console");
    expect(consoleCookieOptions(300)).toMatchObject({ path: "/platform-console", httpOnly: true, sameSite: "strict" });
    expect(consoleCookieOptions(0)).toMatchObject({ path: "/platform-console", maxAge: 0 });
  });
});

describe("Console session reader", () => {
  it("never accepts the Workbench session cookie", async () => {
    jar.values.set("iw_session", CREDENTIAL);
    jar.values.set("DS", CREDENTIAL);
    expect(await readConsoleSession()).toBeNull();
  });

  it("reads a credential with its own valid state", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW * 1000);
    try {
      jar.values.set(CONSOLE_CREDENTIAL_COOKIE, CREDENTIAL);
      jar.values.set(CONSOLE_STATE_COOKIE, await encodeConsoleState(await state()));
      expect(await readConsoleSession()).toMatchObject({ credential: CREDENTIAL, state: { principalId: "person-a" } });
      jar.values.delete(CONSOLE_STATE_COOKIE);
      expect(await readConsoleSession()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
