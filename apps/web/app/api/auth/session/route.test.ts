import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dependencies = vi.hoisted(() => ({ validate: vi.fn(), destination: vi.fn() }));
vi.mock("@/lib/auth/neon-session", () => ({
  verifyProductSessionJwt: async (token: string) => {
    try {
      await dependencies.validate(token);
    } catch {
      return null;
    }
    const part = token.split(".")[1];
    const claims = JSON.parse(Buffer.from(part, "base64url").toString()) as { sub?: string; exp?: number };
    return { userId: claims.sub ?? null, expiresAt: typeof claims.exp === "number" ? claims.exp : null };
  },
}));
vi.mock("@/lib/auth/post-auth-destination", async (original) => ({
  ...await original<typeof import("@/lib/auth/post-auth-destination")>(),
  resolvePostAuthReturnTo: dependencies.destination,
  resolvePostAuthDestination: dependencies.destination,
}));

import { decodeOnboardingState, encodeOnboardingState } from "@/lib/onboarding/server-state";
import { WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { DELETE, GET, POST } from "./route";

describe("platform session after workspace resolution", () => {
  let credential: string;
  beforeEach(() => {
    dependencies.validate.mockReset();
    dependencies.destination.mockReset();
    vi.stubEnv("NEON_AUTH_BASE_URL", "https://auth.fixture.example/auth");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-session-signing-key-with-no-authority");
    // Fixture at the SDK verification boundary, never a live credential.
    credential = `fixture.${Buffer.from(JSON.stringify({ sub: randomUUID(), exp: Math.floor(Date.now()/1000)+600 })).toString("base64url")}.fixture`;
    dependencies.validate.mockResolvedValue({ token: { jwt: credential } });
  });
  afterEach(() => vi.unstubAllEnvs());

  function request() {
    return new NextRequest("https://app.test.spineworkspace.com/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, returnTo: "/workspace/my-work" }),
    });
  }

  it.each([
    [503, "workspace_not_started"],
    [409, "tenant_selection_required"],
  ] as const)("returns %s without an app session when workspace resolution reports %s", async (status, code) => {
    dependencies.destination.mockRejectedValue(new WorkspaceEntryError(code, status));
    const response = await POST(request());
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: code });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("sets the protected app cookie after successful verified entry", async () => {
    dependencies.destination.mockResolvedValue("/workspace/my-work");
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, returnTo: "/workspace/my-work" });
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("iw_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
  });

  it("returns a retryable configuration failure without either cookie when signing is unavailable", async () => {
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    dependencies.destination.mockResolvedValue("/workspace/my-work");
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({error:"workspace_session_unavailable"});
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(dependencies.destination).not.toHaveBeenCalled();
  });

  it("sets verified profile progress without claiming organization completion for returning users", async () => {
    dependencies.destination.mockResolvedValue({
      returnTo: "/workspace/work/account-success/dashboard",
      needsWorkProfile: false,
      tenantId: "tenant-returning",
      workProfile: { role: "cs-manager", projectionId: "account-success" },
    });
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      authenticated: true,
      returnTo: "/workspace/work/account-success/dashboard",
    });
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("iw_session=");
    expect(cookie).toContain("iw_onboarding=");
    expect(await decodeOnboardingState(response.cookies.get("iw_onboarding")?.value)).toMatchObject({profileReady:true,completed:false,tenantId:"tenant-returning"});
  });

  it("replaces old progress with incomplete progress when user needs a work profile", async () => {
    dependencies.destination.mockResolvedValue({
      returnTo: "/onboarding/welcome?next=%2Fworkspace",
      needsWorkProfile: true,
      tenantId: "tenant-new",
      workProfile: null,
    });
    const req = request();
    req.headers.set("cookie", `iw_onboarding=${await encodeOnboardingState({completed:true,profileReady:true,tenantId:"previous-org",principalId:"previous-principal",steps:{},profile:null})}`);
    const response = await POST(req);
    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("iw_session=");
    expect(cookie).toContain("iw_onboarding=");
    expect(await decodeOnboardingState(response.cookies.get("iw_onboarding")?.value)).toMatchObject({profileReady:false,completed:false,tenantId:"tenant-new"});
  });

  it("rejects a credential that the SDK does not validate", async () => {
    dependencies.validate.mockRejectedValue(new Error("invalid fixture"));
    const response = await POST(request());
    expect(response.status).toBe(401);
    expect(dependencies.destination).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});

describe("platform session logout", () => {
  beforeEach(() => vi.stubEnv("NODE_ENV", "production"));
  afterEach(() => vi.unstubAllEnvs());

  it("expires every current-host app credential and onboarding cookie at the root path", async () => {
    const response = await DELETE();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.cookies.getAll().map((cookie) => cookie.name).sort()).toEqual(
      ["iw_session", "DS", "DSR", "iw_onboarding"].sort()
    );
    for (const cookie of response.cookies.getAll()) {
      expect(cookie.value).toBe("");
      expect(cookie.maxAge).toBe(0);
      expect(cookie.path).toBe("/");
      expect(cookie.domain).toBeUndefined();
      expect(cookie.secure).toBe(true);
      expect(cookie.httpOnly).toBe(true);
    }
  });

  it("leaves the current app unauthenticated after applying logout cookie expirations", async () => {
    const jar = new Map([
      ["iw_session", "fixture-app-session"],
      ["DS", "fixture-sdk-session"],
      ["DSR", "fixture-refresh"],
      ["iw_onboarding", "fixture-progress"],
    ]);
    for (const cookie of (await DELETE()).cookies.getAll()) {
      if (cookie.maxAge === 0 && cookie.path === "/" && !cookie.domain) jar.delete(cookie.name);
    }
    const response = await GET(new NextRequest("https://app.test.spineworkspace.com/api/auth/session", {
      headers: { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join("; ") },
    }));
    expect(await response.json()).toEqual({ authenticated: false });
    expect(jar.size).toBe(0);
  });

  it("clears the same cookies over local HTTP development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const response = await DELETE();
    expect(response.cookies.getAll()).toHaveLength(4);
    for (const cookie of response.cookies.getAll()) expect(cookie.secure).toBe(false);
  });
});
