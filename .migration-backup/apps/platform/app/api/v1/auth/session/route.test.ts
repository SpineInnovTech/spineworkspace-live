import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  verifyJwt: vi.fn(),
  verifyCredential: vi.fn(),
  tenantChoices: vi.fn(),
  getConsoleSession: vi.fn(),
  resolveActor: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (mocks.jar.has(name) ? { name, value: mocks.jar.get(name)! } : undefined),
  }),
}));
vi.mock("@spineworkspace/types", () => ({
  neonAuthBaseUrlFromEnv: (env: Record<string, string | undefined>) => env.NEON_AUTH_URL ?? null,
  verifyNeonAuthJwt: mocks.verifyJwt,
}));
vi.mock("@/lib/server/credential", () => ({
  verifyCredential: mocks.verifyCredential,
  tenantChoices: mocks.tenantChoices,
}));
vi.mock("@/lib/server/session", () => ({
  getConsoleSession: mocks.getConsoleSession,
  resolveActor: mocks.resolveActor,
}));

import { DELETE, GET, POST } from "./route";
import {
  CONSOLE_CREDENTIAL_COOKIE,
  CONSOLE_SESSION_MAX_SECONDS,
  CONSOLE_STATE_COOKIE,
  credentialBinding,
  decodeConsoleState,
  encodeConsoleState,
} from "@/lib/server/console-session";

const ORIGIN = "https://platform.test";
const now = () => Math.floor(Date.now() / 1000);

function signIn(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request(`${ORIGIN}/api/v1/auth/session`, {
      method: "POST",
      headers: { origin: ORIGIN, "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    })
  );
}

function cookiesOf(response: Response): Record<string, string> {
  return Object.fromEntries(
    response.headers.getSetCookie().map((line) => [line.slice(0, line.indexOf("=")), line])
  );
}

function admin(tenantId: string, userId = "person-a") {
  return { ok: true, userId, tenantId, workspaceId: "workspace-a", profile: "admin" };
}

beforeEach(() => {
  vi.stubEnv("SESSION_SECRET", "");
  mocks.jar.clear();
  for (const mock of [mocks.verifyJwt, mocks.verifyCredential, mocks.tenantChoices, mocks.getConsoleSession, mocks.resolveActor]) {
    mock.mockReset();
  }
  vi.stubEnv("NEON_AUTH_URL", "https://auth.test/neondb/auth");
  vi.stubEnv("IW_ONBOARDING_SECRET", "route-test-secret-0123456789");
  vi.stubEnv("SPINE_PLATFORM_OWNER_TENANTS", "owner-tenant");
  vi.stubEnv("NODE_ENV", "production");
  mocks.verifyJwt.mockResolvedValue({ sub: "person-a", exp: now() + 600 });
});
afterEach(() => vi.unstubAllEnvs());

describe("Console administrator sign-in", () => {
  it("returns a prefixed browser destination and scoped cookies in the mounted Console", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "/platform-console");
    mocks.verifyCredential.mockResolvedValue(admin("customer-tenant"));
    const response = await signIn({ credential: "a.b.c", next: "/platform-console/control/tenants" });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ destination: "/platform-console/", platformOwner: false });
    for (const line of response.headers.getSetCookie()) expect(line).toContain("Path=/platform-console");
  });
  it("refuses a request without this Console's origin before reading the credential", async () => {
    const attempts: Record<string, string>[] = [{ origin: "" }, { origin: "https://attacker.test" }, { "sec-fetch-site": "cross-site" }];
    for (const headers of attempts) {
      const response = await signIn({ credential: "a.b.c" }, headers);
      expect(response.status).toBe(403);
      expect(response.headers.getSetCookie()).toEqual([]);
    }
    expect(mocks.verifyJwt).not.toHaveBeenCalled();
  });

  it("requires JSON and a signed credential", async () => {
    const form = await POST(new Request(`${ORIGIN}/api/v1/auth/session`, { method: "POST", headers: { origin: ORIGIN, "content-type": "text/plain" }, body: "x" }));
    expect(form.status).toBe(415);
    expect((await signIn({ credential: "not-a-jwt" })).status).toBe(400);
  });

  it("refuses a credential One Auth did not sign", async () => {
    mocks.verifyJwt.mockResolvedValue(null);
    const response = await signIn({ credential: "a.b.c" });
    expect(response.status).toBe(401);
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(mocks.verifyCredential).not.toHaveBeenCalled();
  });

  it("signs a platform owner in to the Console overview with host-only, strict cookies", async () => {
    mocks.verifyCredential.mockResolvedValue(admin("owner-tenant"));
    const response = await signIn({ credential: "Bearer a.b.c" });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, destination: "/", platformOwner: true });
    const cookies = cookiesOf(response);
    for (const name of [CONSOLE_CREDENTIAL_COOKIE, CONSOLE_STATE_COOKIE]) {
      const line = cookies[name].toLowerCase();
      expect(line).toContain("httponly");
      expect(line).toContain("secure");
      expect(line).toContain("samesite=strict");
      expect(line).not.toContain("domain=");
      expect(Number(/max-age=(\d+)/.exec(line)![1])).toBeLessThanOrEqual(600);
    }
    expect(cookies[CONSOLE_CREDENTIAL_COOKIE]).toContain(`${CONSOLE_CREDENTIAL_COOKIE}=a.b.c;`);
  });

  it("keeps organization admins off the retired Control Board and foreign destinations", async () => {
    mocks.verifyCredential.mockResolvedValue(admin("customer-tenant"));
    const cases: [string | undefined, string][] = [
      [undefined, "/"],
      ["/control/tenants", "/"],
      ["/members?tab=pending", "/members?tab=pending"],
      ["//attacker.test/phish", "/"],
      ["/api/v1/auth/session", "/"],
      ["/connections?token=leak", "/"],
    ];
    for (const [next, destination] of cases) {
      const body = await (await signIn({ credential: "a.b.c", ...(next ? { next } : {}) })).json();
      expect(body).toMatchObject({ destination, platformOwner: false });
    }
  });

  it("sends nobody, platform owners included, to the retired Control Board", async () => {
    mocks.verifyCredential.mockResolvedValue(admin("owner-tenant"));
    for (const next of ["/control", "/control/tenants"]) {
      const body = await (await signIn({ credential: "a.b.c", next })).json();
      expect(body).toMatchObject({ destination: "/", platformOwner: true });
    }
  });

  it("gives an ordinary member a Console session exactly like an admin", async () => {
    mocks.verifyCredential.mockResolvedValue({ ...admin("customer-tenant"), profile: "member" });
    const response = await signIn({ credential: "a.b.c" });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, tenantId: "customer-tenant", platformOwner: false });
    const cookies = cookiesOf(response);
    for (const name of [CONSOLE_CREDENTIAL_COOKIE, CONSOLE_STATE_COOKIE]) {
      const line = cookies[name].toLowerCase();
      expect(line).toContain("httponly");
      expect(line).toContain("secure");
      expect(line).toContain("samesite=strict");
    }
  });

  it("never gives a guest a Console session", async () => {
    mocks.verifyCredential.mockResolvedValue({ ...admin("customer-tenant"), profile: "guest" });
    const response = await signIn({ credential: "a.b.c" });
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "console_admin_required" });
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it("asks a person in several organizations to choose, then verifies that choice", async () => {
    mocks.verifyCredential.mockResolvedValueOnce({ ok: false, error: "selection", status: 409 });
    mocks.tenantChoices.mockResolvedValue([{ id: "t1", name: "Acme" }, { id: "t2", name: "Globex" }]);
    const choose = await signIn({ credential: "a.b.c" });
    expect(choose.status).toBe(409);
    expect(await choose.json()).toEqual({ error: "tenant_selection_required", tenants: [{ id: "t1", name: "Acme" }, { id: "t2", name: "Globex" }] });
    mocks.verifyCredential.mockResolvedValue(admin("t2"));
    expect((await signIn({ credential: "a.b.c", tenantId: "t2" })).status).toBe(200);
    expect(mocks.verifyCredential).toHaveBeenLastCalledWith("a.b.c", { principalId: "person-a", tenantId: "t2" });
  });

  it("refuses a Gateway identity that differs from the signed credential", async () => {
    mocks.verifyCredential.mockResolvedValue(admin("customer-tenant", "someone-else"));
    const response = await signIn({ credential: "a.b.c" });
    expect(response.status).toBe(401);
    expect(response.headers.getSetCookie()).toEqual([]);
  });
});

describe("Console session renewal", () => {
  async function existingSession(overrides: { signedInAt?: number; principalId?: string } = {}) {
    const signedInAt = overrides.signedInAt ?? now() - 3600;
    const state = {
      principalId: overrides.principalId ?? "person-a",
      tenantId: "customer-tenant",
      credentialBinding: await credentialBinding("old.cred.ential"),
      signedInAt,
      expiresAt: signedInAt + CONSOLE_SESSION_MAX_SECONDS,
      credentialExpiresAt: now() + 30,
    };
    mocks.jar.set(CONSOLE_CREDENTIAL_COOKIE, "old.cred.ential");
    mocks.jar.set(CONSOLE_STATE_COOKIE, await encodeConsoleState(state));
    return state;
  }

  it("replaces the credential but never moves the sign-in time or the absolute end", async () => {
    const before = await existingSession();
    mocks.verifyCredential.mockResolvedValue(admin("customer-tenant"));
    const response = await signIn({ credential: "new.cred.ential", intent: "renewal" });
    expect(response.status).toBe(200);
    expect(mocks.verifyCredential).toHaveBeenCalledWith("new.cred.ential", { principalId: "person-a", tenantId: "customer-tenant" });
    const stateCookie = /spine_console_state=([^;]+)/.exec(cookiesOf(response)[CONSOLE_STATE_COOKIE])![1];
    const after = await decodeConsoleState(stateCookie, "new.cred.ential");
    expect(after).toMatchObject({ signedInAt: before.signedInAt, expiresAt: before.expiresAt });
  });

  it("ends the session when a different person renews it", async () => {
    await existingSession({ principalId: "person-b" });
    const response = await signIn({ credential: "new.cred.ential", intent: "renewal" });
    expect(response.status).toBe(401);
    expect(cookiesOf(response)[CONSOLE_CREDENTIAL_COOKIE].toLowerCase()).toContain("max-age=0");
    expect(mocks.verifyCredential).not.toHaveBeenCalled();
  });

  it("ends the session at its 8-hour limit instead of renewing", async () => {
    await existingSession({ signedInAt: now() - CONSOLE_SESSION_MAX_SECONDS + 60 });
    const response = await signIn({ credential: "new.cred.ential", intent: "renewal" });
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "console_session_ended" });
  });

  it("keeps a demoted member signed in, read-only", async () => {
    await existingSession();
    mocks.verifyCredential.mockResolvedValue({ ...admin("customer-tenant"), profile: "member" });
    const response = await signIn({ credential: "new.cred.ential", intent: "renewal" });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, tenantId: "customer-tenant" });
    expect(cookiesOf(response)[CONSOLE_STATE_COOKIE].toLowerCase()).not.toContain("max-age=0");
  });
});

describe("Console session status and sign-out", () => {
  it("reports the verified Console session with its times", async () => {
    const signedInAt = now() - 60;
    mocks.getConsoleSession.mockResolvedValue({
      session: { userId: "person-a", tenantId: "owner-tenant", workspaceId: "w", profile: "admin" },
      credential: "a.b.c",
      state: { principalId: "person-a", tenantId: "owner-tenant", credentialBinding: "0".repeat(64), signedInAt, expiresAt: signedInAt + CONSOLE_SESSION_MAX_SECONDS, credentialExpiresAt: signedInAt + 900 },
    });
    const body = await (await GET(new Request(`${ORIGIN}/api/v1/auth/session`))).json();
    expect(body).toMatchObject({ authenticated: true, platformOwner: true, signedInAt, recentSignIn: true });
    expect(JSON.stringify(body)).not.toContain("a.b.c");
  });

  it("does not treat a cookie's presence as authentication", async () => {
    mocks.getConsoleSession.mockResolvedValue(null);
    mocks.resolveActor.mockResolvedValue(null);
    const response = await GET(new Request(`${ORIGIN}/api/v1/auth/session`, { headers: { cookie: "spine_console_session=forged" } }));
    expect(response.status).toBe(401);
  });

  it("ends only the Console session, host-only", async () => {
    const response = await DELETE(new Request(`${ORIGIN}/api/v1/auth/session`, { method: "DELETE", headers: { origin: ORIGIN } }));
    expect(response.status).toBe(200);
    const cookies = cookiesOf(response);
    expect(Object.keys(cookies).sort()).toEqual([CONSOLE_CREDENTIAL_COOKIE, CONSOLE_STATE_COOKIE].sort());
    for (const line of Object.values(cookies)) {
      expect(line.toLowerCase()).toContain("max-age=0");
      expect(line.toLowerCase()).not.toContain("domain=");
    }
  });

  it("rejects a cross-origin sign-out before changing cookies", async () => {
    const response = await DELETE(new Request(`${ORIGIN}/api/v1/auth/session`, { method: "DELETE", headers: { origin: "https://attacker.test" } }));
    expect(response.status).toBe(403);
    expect(response.headers.getSetCookie()).toEqual([]);
  });
});
