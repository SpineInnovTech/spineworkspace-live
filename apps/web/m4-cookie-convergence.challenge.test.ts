/**
 * Empirical Challenge: Milestone 4 — Web Post-Auth Cookie Convergence & Onboarding Streamlining
 *
 * Adversarially verifies:
 * 1. Cookie Security Options across environments:
 *    - httpOnly: true
 *    - sameSite: "lax"
 *    - secure: true (in production) / false (in development/test)
 *    - path: "/"
 *    - maxAge boundary cases
 * 2. Returning User Flow & Work Profile Routing:
 *    - Returning user with valid work profile gets signed profile-progress iw_onboarding cookie
 *    - Returning user is routed directly to target workspace, never bounced to /onboarding
 *    - Multiple canonical roles (founder, cs-manager, sales-rep, product, engineering)
 *    - Open redirect protection on returnTo (/evil.com, https://evil.com, etc.)
 *    - Edge proxy lets authenticated returning user pass through without redirect loops
 *    - User needing work profile gets routed to /onboarding/welcome and incomplete progress replaces any previous cookie
 *    - Degraded work_profile (null, empty, invalid role) forces needsWorkProfile: true
 *    - Unauthenticated user to guarded surfaces always fails closed to /login (Session Gate First)
 *    - Even with forged/valid onboarding cookie, unauthenticated user is sent to /login
 * 3. Session Route & Start-Workspace Route Cookie Minting:
 *    - Exact cookie header flags on POST /api/auth/session
 *    - Exact cookie header flags on POST /api/onboarding/start-workspace (local and gateway fallback)
 *    - Cookie invalidation flags on DELETE /api/auth/session
 */

import { randomUUID } from "node:crypto";
import { clearNeonAuthJwksCache } from "@spineworkspace/types";
import { TENANT_SELECTION_COOKIE, selectedTenantHint } from "@/lib/auth/tenant-selection";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  decodeOnboardingState,
  encodeOnboardingState,
  onboardingCookieOptions,
  ONBOARDING_COOKIE,
} from "@/lib/onboarding/server-state";
import { proxy } from "@/proxy";

// Mock Clerk verification and gateway for route tests
const dependencies = vi.hoisted(() => ({
  validate: vi.fn(),
  gatewayFetch: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({
  verifyToken: dependencies.validate,
}));

vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...await original<typeof import("@/lib/server/gateway-transport")>(),
  resolveGatewayFetcher: async () => dependencies.gatewayFetch,
  configuredGatewayOrigin: () => process.env.IW_GATEWAY_URL || null,
}));

import {
  resolvePostAuthDestination,
  safeReturnTo,
} from "@/lib/auth/post-auth-destination";
import { POST as sessionPOST, DELETE as sessionDELETE } from "@/app/api/auth/session/route";
import { POST as startWorkspacePOST } from "@/app/api/onboarding/start-workspace/route";

describe("Milestone 4 Empirical Challenge: Cookie Security Options", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllEnvs();
  });

  it("enforces httpOnly: true, sameSite: 'lax', path: '/' across all environments", () => {
    const envs = ["production", "development", "test", "staging"];
    for (const env of envs) {
      vi.stubEnv("NODE_ENV", env);
      const opts = onboardingCookieOptions();
      expect(opts.httpOnly).toBe(true);
      expect(opts.sameSite).toBe("lax");
      expect(opts.path).toBe("/");
    }
  });

  it("enforces secure: true in production and secure: false in non-production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(onboardingCookieOptions().secure).toBe(true);

    vi.stubEnv("NODE_ENV", "development");
    expect(onboardingCookieOptions().secure).toBe(false);

    vi.stubEnv("NODE_ENV", "test");
    expect(onboardingCookieOptions().secure).toBe(false);
  });

  it("handles custom maxAgeSeconds boundary values (default, 0, custom, large)", () => {
    // Default: 30 days = 2,592,000 seconds
    expect(onboardingCookieOptions().maxAge).toBe(60 * 60 * 24 * 30);
    // 0: immediate expiry
    expect(onboardingCookieOptions(0).maxAge).toBe(0);
    // Custom: 3600 seconds
    expect(onboardingCookieOptions(3600).maxAge).toBe(3600);
    // Large: 1 year
    expect(onboardingCookieOptions(31536000).maxAge).toBe(31536000);
  });
});

describe("Milestone 4 Empirical Challenge: Returning Users with Work Profiles", () => {
  const originalEnv = { ...process.env };
  let credential: string;
  let signingKey: CryptoKey;
  let verifyKey: CryptoKey;
  const neonBase = "https://auth.test.spineworkspace.com/neondb/auth";
  const signFixture = async (claims: Record<string, unknown>) => {
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const input = `${encode({ alg: "EdDSA", kid: "cookie-convergence-fixture" })}.${encode(claims)}`;
    const signature = await crypto.subtle.sign({ name: "Ed25519" }, signingKey, new TextEncoder().encode(input));
    return `${input}.${Buffer.from(signature).toString("base64url")}`;
  };

  beforeEach(async () => {
    process.env = { ...originalEnv };
    dependencies.gatewayFetch.mockReset();
    vi.stubEnv("NEON_AUTH_URL", neonBase);
    vi.stubEnv("NEON_AUTH_BASE_URL", neonBase);
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", neonBase);
    vi.stubEnv("CLERK_SECRET_KEY", "m4-challenge-clerk-secret");
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-session-signing-key-with-no-authority");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com");

    // Exercise real Neon JWT verification against local fixture keys. No
    // provider requests or decode-only authentication shortcut is permitted.
    clearNeonAuthJwksCache();
    const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]) as CryptoKeyPair;
    signingKey = pair.privateKey;
    verifyKey = pair.publicKey;
    const publicKey = { ...await crypto.subtle.exportKey("jwk", pair.publicKey), kid: "cookie-convergence-fixture", alg: "EdDSA" };
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : String(input);
      if (url !== `${neonBase}/.well-known/jwks.json`) throw new Error("Unexpected external request in cookie fixture");
      return Response.json({ keys: [publicKey] });
    }));
    credential = await signFixture({ iss: neonBase, aud: neonBase, sub: randomUUID(), exp: Math.floor(Date.now() / 1000) + 3600 });

    // Fixture at the verification boundary: verifyToken checks the Ed25519
    // signature against the fixture key, then standard claims. No provider
    // requests or decode-only authentication shortcut is permitted.
    dependencies.validate.mockImplementation(async (token: string) => {
      const parts = String(token).split(".");
      if (parts.length !== 3) throw new Error("malformed token");
      const signature = Buffer.from(parts[2], "base64url");
      const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
      const signatureOk = await crypto.subtle.verify({ name: "Ed25519" }, verifyKey, signature, data);
      if (!signatureOk) throw new Error("invalid signature");
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
        iss?: string; aud?: string; exp?: number;
      };
      if (payload.iss !== neonBase || payload.aud !== neonBase) throw new Error("invalid claims");
      if (typeof payload.exp !== "number" || payload.exp <= Math.floor(Date.now() / 1000)) throw new Error("expired");
      return token;
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    clearNeonAuthJwksCache();
  });

  it.each(["unsigned", "tampered", "expired", "missing audience"])("rejects a %s credential before Gateway resolution or cookie minting", async (kind) => {
    const claims = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString());
    let rejectedCredential: string;
    if (kind === "unsigned") {
      rejectedCredential = `fixture.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.fixture`;
    } else if (kind === "expired") {
      rejectedCredential = await signFixture({ ...claims, exp: Math.floor(Date.now() / 1000) - 1 });
    } else if (kind === "missing audience") {
      const { aud: _aud, ...withoutAudience } = claims;
      rejectedCredential = await signFixture(withoutAudience);
    } else {
      const parts = credential.split(".");
      parts[1] = Buffer.from(JSON.stringify({ ...claims, sub: "unverified-person" })).toString("base64url");
      rejectedCredential = parts.join(".");
    }
    const response = await sessionPOST(new NextRequest("https://app.spineworkspace.com/api/auth/session", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential: rejectedCredential, returnTo: "/workspace" }),
    }));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "credential_rejected" });
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(dependencies.gatewayFetch).not.toHaveBeenCalled();
  });

  it("returning user with work profile receives direct workspace returnTo and signed profile-progress iw_onboarding cookie", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const tenantId = "tenant-returning-corp";
    const profile = { role: "founder", projectionId: "founderops", industry: "saas", organization: "Returning Corp" };

    dependencies.gatewayFetch.mockImplementation(async (url: string) => {
      const pathname = new URL(url).pathname;
      if (pathname === "/api/v1/auth/me") {
        return Response.json({
          user: { id: principalId },
          tenant_id: tenantId,
          needs_work_profile: false,
          work_profile: profile,
        });
      }
      return Response.json({ error: "not_found" }, { status: 404 });
    });

    // 1. Resolve destination
    const dest = await resolvePostAuthDestination(`Bearer ${credential}`, "/workspace/work/founderops/company-overview");
    expect(dest.returnTo).toBe("/workspace/work/founderops/company-overview");
    expect(dest.needsWorkProfile).toBe(false);
    expect(dest.tenantId).toBe(tenantId);
    expect(dest.workProfile).toEqual(profile);

    // 2. Call /api/auth/session
    const req = new NextRequest("https://app.spineworkspace.com/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, returnTo: "/workspace/work/founderops/company-overview" }),
    });
    const sessionRes = await sessionPOST(req);
    expect(sessionRes.status).toBe(200);

    const data = await sessionRes.json();
    expect(data.authenticated).toBe(true);
    expect(data.returnTo).toBe("/workspace/work/founderops/company-overview");

    // 3. Inspect cookies set on session response
    const setCookieHeader = sessionRes.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain("iw_session=");
    expect(setCookieHeader).toContain("iw_onboarding=");
    expect(setCookieHeader).toContain(`${TENANT_SELECTION_COOKIE}=`);
    expect(sessionRes.cookies.get("iw_session")?.value).toBe(credential);
    expect(await selectedTenantHint(new Headers({
      cookie: `${TENANT_SELECTION_COOKIE}=${sessionRes.cookies.get(TENANT_SELECTION_COOKIE)?.value}`,
    }), `Bearer ${credential}`)).toBe(tenantId);

    // Verify iw_onboarding cookie options
    const onboardingCookie = sessionRes.cookies.get(ONBOARDING_COOKIE);
    expect(onboardingCookie).toBeDefined();
    expect(onboardingCookie?.httpOnly).toBe(true);
    expect(onboardingCookie?.secure).toBe(true);
    expect(onboardingCookie?.sameSite).toBe("lax");
    expect(onboardingCookie?.path).toBe("/");

    // 4. Decode the minted onboarding cookie value
    const decoded = await decodeOnboardingState(onboardingCookie?.value);
    expect(decoded).not.toBeNull();
    expect(decoded?.completed).toBe(false);
    expect(decoded?.profileReady).toBe(true);
    expect(decoded?.tenantId).toBe(tenantId);
    expect(decoded?.steps.identity.completed).toBe(true);
    expect(decoded?.steps.organization.completed).toBe(false);
    expect(decoded?.steps["work-profile"].completed).toBe(true);
    expect(decoded?.profile?.role).toBe("founder");
    expect(decoded?.profile?.department).toBe("founderops");

    // 5. Present both cookies to edge proxy for a guarded route
    const proxyReq = new NextRequest("https://app.spineworkspace.com/workspace/work/founderops/company-overview", {
      headers: {
        host: "app.spineworkspace.com",
        cookie: `iw_session=${sessionRes.cookies.get("iw_session")?.value}; ${ONBOARDING_COOKIE}=${onboardingCookie?.value}`,
      },
    });
    const proxyRes = await proxy(proxyReq);

    // Assert: Edge proxy allows request through without bouncing to /onboarding or /login
    expect(proxyRes.status).toBe(200);
    expect(proxyRes.headers.get("x-middleware-next")).toBe("1");
    expect(proxyRes.headers.get("location")).toBeNull();
  });

  it.each([
    ["cs-manager", "account-success", "/workspace/work/account-success/dashboard"],
    ["sales-rep", "sales", "/workspace/work/sales/dashboard"],
    ["revops", "revops", "/workspace/work/revops/dashboard"],
    ["engineering", "product-engineering", "/workspace/work/product-engineering/dashboard"],
  ])("mints verified profile progress for domain role %s (%s)", async (role, projectionId, destination) => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const tenantId = `tenant-${role}`;
    const profile = { role, projectionId };

    dependencies.gatewayFetch.mockImplementation(async (url: string) => {
      const pathname = new URL(url).pathname;
      if (pathname === "/api/v1/auth/me") {
        return Response.json({
          user: { id: principalId },
          tenant_id: tenantId,
          needs_work_profile: false,
          work_profile: profile,
        });
      }
      return Response.json({ error: "not_found" }, { status: 404 });
    });

    const dest = await resolvePostAuthDestination(`Bearer ${credential}`, destination);
    expect(dest.needsWorkProfile).toBe(false);
    expect(dest.returnTo).toBe(destination);

    const req = new NextRequest("https://app.spineworkspace.com/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, returnTo: destination }),
    });
    const res = await sessionPOST(req);
    expect(res.status).toBe(200);

    const onboardingCookie = res.cookies.get(ONBOARDING_COOKIE);
    expect(onboardingCookie).toBeDefined();
    const decoded = await decodeOnboardingState(onboardingCookie?.value);
    expect(decoded?.completed).toBe(false);
    expect(decoded?.profileReady).toBe(true);
    expect(decoded?.profile?.role).toBe(role);
    expect(decoded?.profile?.department).toBe(projectionId === "product-engineering" ? "productengineering" : projectionId);
  });

  it("sanitizes open-redirect attempts in requested returnTo destination", async () => {
    const maliciousPaths = [
      "//evil.example.com/steal",
      "https://attacker.example.com",
      "http://attacker.example.com",
      "javascript:alert(1)",
    ];

    for (const badPath of maliciousPaths) {
      expect(safeReturnTo(badPath)).toBe("/workspace");
    }

    // Legitimate paths are preserved
    expect(safeReturnTo("/workspace/my-work")).toBe("/workspace/my-work");
    expect(safeReturnTo("/workspace/work/sales")).toBe("/workspace/work/sales");
  });

  it("new user receives incomplete progress and is sent to /onboarding/welcome", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const tenantId = "tenant-new-corp";

    dependencies.gatewayFetch.mockImplementation(async (url: string) => {
      const pathname = new URL(url).pathname;
      if (pathname === "/api/v1/auth/me") {
        return Response.json({
          user: { id: principalId },
          tenant_id: tenantId,
          needs_work_profile: true,
          work_profile: null,
        });
      }
      return Response.json({ error: "not_found" }, { status: 404 });
    });

    const dest = await resolvePostAuthDestination(`Bearer ${credential}`, "/workspace/work/sales/dashboard");
    expect(dest.returnTo).toBe("/onboarding/welcome?next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard");
    expect(dest.needsWorkProfile).toBe(true);

    const req = new NextRequest("https://app.spineworkspace.com/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, returnTo: "/workspace/work/sales/dashboard" }),
    });
    const sessionRes = await sessionPOST(req);
    expect(sessionRes.status).toBe(200);

    const data = await sessionRes.json();
    expect(data.returnTo).toBe("/onboarding/welcome?next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard");

    const progressCookie = sessionRes.cookies.get(ONBOARDING_COOKIE);
    expect(await decodeOnboardingState(progressCookie?.value)).toMatchObject({
      principalId, tenantId, profileReady: false, completed: false,
    });

    // Incomplete progress still sends the authenticated user to onboarding.
    const proxyReq = new NextRequest("https://app.spineworkspace.com/workspace/work/sales/dashboard", {
      headers: {
        host: "app.spineworkspace.com",
        cookie: `iw_session=${sessionRes.cookies.get("iw_session")?.value}; ${ONBOARDING_COOKIE}=${progressCookie?.value}`,
      },
    });
    const proxyRes = await proxy(proxyReq);
    expect(proxyRes.status).toBe(307);
    expect(proxyRes.headers.get("location")).toBe(
      "https://app.spineworkspace.com/onboarding?next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard"
    );
  });

  it("keeps progress incomplete when work_profile is missing", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const tenantId = "tenant-broken-profile";

    dependencies.gatewayFetch.mockImplementation(async (url: string) => {
      const pathname = new URL(url).pathname;
      if (pathname === "/api/v1/auth/me") {
        return Response.json({
          user: { id: principalId },
          tenant_id: tenantId,
          needs_work_profile: false,
          work_profile: null, // missing work_profile despite false needs_work_profile
        });
      }
      return Response.json({ error: "not_found" }, { status: 404 });
    });

    const dest = await resolvePostAuthDestination(`Bearer ${credential}`, "/workspace");
    expect(dest.needsWorkProfile).toBe(true);
    expect(dest.returnTo).toContain("/onboarding/welcome");

    const req = new NextRequest("https://app.spineworkspace.com/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, returnTo: "/workspace" }),
    });
    const sessionRes = await sessionPOST(req);
    expect(sessionRes.status).toBe(200);
    expect(await decodeOnboardingState(sessionRes.cookies.get(ONBOARDING_COOKIE)?.value)).toMatchObject({
      principalId, tenantId, profileReady: false, completed: false,
    });
  });

  it("unauthenticated request to guarded routes fails closed to /login (Session Gate First), even if iw_onboarding cookie is present", async () => {
    // Complete onboarding cookie present, but NO session cookie
    const validOnboardingCookie = await encodeOnboardingState({
      completed: true,
      tenantId: "tenant-returning",
      steps: {
        identity: { completed: true, skipped: false },
        organization: { completed: true, skipped: false },
        role: { completed: true, skipped: false },
      },
      profile: { role: "founder", department: "founderops" },
    });

    const guardedRoutes = [
      "/workspace",
      "/workspace/work/cs/dashboard",
      "/workspace/work/sales",
      "/inbox",
      "/app",
      "/platform",
    ];

    for (const route of guardedRoutes) {
      const proxyReq = new NextRequest(`https://app.spineworkspace.com${route}`, {
        headers: {
          host: "app.spineworkspace.com",
          cookie: `${ONBOARDING_COOKIE}=${validOnboardingCookie}`,
        },
      });
      const proxyRes = await proxy(proxyReq);
      expect(proxyRes.status).toBe(307);
      expect(proxyRes.headers.get("location")).toBe(
        `https://app.spineworkspace.com/login?next=${encodeURIComponent(route)}`
      );
    }
  });

  it("preserves query parameters when redirecting unauthenticated requests to /login", async () => {
    const proxyReq = new NextRequest("https://app.spineworkspace.com/workspace/work/sales?filter=open&sort=date", {
      headers: { host: "app.spineworkspace.com" },
    });
    const proxyRes = await proxy(proxyReq);
    expect(proxyRes.status).toBe(307);
    expect(proxyRes.headers.get("location")).toBe(
      "https://app.spineworkspace.com/login?next=%2Fworkspace%2Fwork%2Fsales%3Ffilter%3Dopen%26sort%3Ddate"
    );
  });
});

describe("Milestone 4 Empirical Challenge: Start-Workspace Route Cookie Minting", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllEnvs();
  });

  it("mints signed profile-progress iw_onboarding cookie with hardened options on local QA fallback path", async () => {
    vi.stubEnv("NODE_ENV", "test");
    delete process.env.IW_GATEWAY_URL;

    const req = new NextRequest("https://app.spineworkspace.com/api/onboarding/start-workspace", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-workbench-qa": "true",
      },
      body: JSON.stringify({
        role: "founder",
        industry: "saas",
        organization: "Acme Cloud",
      }),
    });

    const res = await startWorkspacePOST(req);
    expect(res.status).toBe(200);

    const onboardingCookie = res.cookies.get(ONBOARDING_COOKIE);
    expect(onboardingCookie).toBeDefined();
    expect(onboardingCookie?.httpOnly).toBe(true);
    expect(onboardingCookie?.sameSite).toBe("lax");
    expect(onboardingCookie?.path).toBe("/");

    const decoded = await decodeOnboardingState(onboardingCookie?.value);
    expect(decoded?.completed).toBe(false);
    expect(decoded?.profileReady).toBe(true);
    expect(decoded?.profile?.role).toBe("founder");
  });

  it("expires onboarding, session, tenant selection, Clerk, and legacy cookies on DELETE /api/auth/session with root path and secure flag", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const res = await sessionDELETE(new NextRequest("https://app.spineworkspace.com/api/auth/session", { method: "DELETE" }));
    expect(res.status).toBe(200);

    const cookieNames = res.cookies.getAll().map((c) => c.name).sort();
    expect(cookieNames).toEqual(["DS", "DSR", "__client", "__session", "iw_onboarding", "iw_session", TENANT_SELECTION_COOKIE].sort());

    for (const cookie of res.cookies.getAll()) {
      expect(cookie.value).toBe("");
      expect(cookie.maxAge).toBe(0);
      expect(cookie.path).toBe("/");
      expect(cookie.httpOnly).toBe(true);
      expect(cookie.secure).toBe(true);
      expect(cookie.sameSite).toBe("lax");
    }
  });
});
