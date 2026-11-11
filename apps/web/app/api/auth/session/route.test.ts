import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dependencies = vi.hoisted(() => ({ verify: vi.fn(), destination: vi.fn(), scope: vi.fn(), identity: vi.fn() }));
vi.mock("@spineworkspace/types", async (original) => {
  const actual = await original<typeof import("@spineworkspace/types")>();
  return { ...actual, verifyNeonAuthJwt: dependencies.verify };
});
vi.mock("@/lib/auth/post-auth-destination", async (original) => ({
  ...await original<typeof import("@/lib/auth/post-auth-destination")>(),
  resolvePostAuthReturnTo: dependencies.destination,
  resolvePostAuthDestination: dependencies.destination,
}));

vi.mock("@/lib/auth/renewal-scope", () => ({ verifyRenewalScope: dependencies.scope }));

vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: dependencies.identity }));

import { decodeOnboardingState, encodeOnboardingState } from "@/lib/onboarding/server-state";
import { encodeTenantSelection, selectedTenantHint, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { DELETE, GET, POST } from "./route";
import { createPendingInvitation, PENDING_INVITATION_COOKIE } from "@/lib/auth/pending-invitation";

describe("platform session after workspace resolution", () => {
  let credential: string;
  let selectionCookie: string;
  beforeEach(async () => {
    dependencies.verify.mockReset();
    dependencies.destination.mockReset();
    dependencies.scope.mockReset().mockResolvedValue({ ok: true });
    vi.stubEnv("NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-session-signing-key-with-no-authority");
    // Fixture at the SDK verification boundary, never a live credential.
    credential = `fixture.${Buffer.from(JSON.stringify({ sub: randomUUID(), exp: Math.floor(Date.now()/1000)+600 })).toString("base64url")}.fixture`;
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    selectionCookie = `${TENANT_SELECTION_COOKIE}=${await encodeTenantSelection({ principalId, tenantId: "tenant-selected", bearer: "old.fixture.jwt" })}`;
    dependencies.verify.mockImplementation(async (token: string) => {
      const payload = JSON.parse(Buffer.from(token.split(".")[1] || "", "base64url").toString("utf8")) as { sub?: string; exp?: number };
      return { sub: payload.sub, exp: payload.exp };
    });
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

  it("establishes identity for a prepared invitation without provisioning an organization", async () => {
    const req = request();
    const pending = await createPendingInvitation("fixture-invitation", "/auth/platform?target=integrations");
    const response = await POST(new NextRequest(req.url, {method:"POST",headers:{"content-type":"application/json",cookie:`${PENDING_INVITATION_COOKIE}=${pending}`},body:JSON.stringify({credential,returnTo:"/invitations/accept"})}));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({authenticated:true,returnTo:"/invitations/accept"});
    expect(dependencies.destination).not.toHaveBeenCalled();
    expect(response.cookies.get("iw_session")?.httpOnly).toBe(true);
  });
  it("requires signed pending state before the pre-membership invitation entry", async () => {
    const response = await POST(new NextRequest(request().url, {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({credential,returnTo:"/invitations/accept"})}));
    expect(response.status).toBe(409);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(dependencies.destination).not.toHaveBeenCalled();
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

  it("sets an owned shared-domain session and expires the old host-only one when configured", async () => {
    vi.stubEnv("AUTH_COOKIE_DOMAIN", "test.spineworkspace.com");
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", needsWorkProfile: false, tenantId: "tenant-a", workProfile: null });
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(response.cookies.get("iw_session")?.domain).toBe("test.spineworkspace.com");
    expect(response.cookies.get(TENANT_SELECTION_COOKIE)?.domain).toBe("test.spineworkspace.com");
    expect(response.headers.get("set-cookie")).toContain("Domain=test.spineworkspace.com");
    expect(response.headers.get("set-cookie")).toContain("iw_session=; Path=/; Max-Age=0");
    expect(response.headers.get("set-cookie")).toContain(`${TENANT_SELECTION_COOKIE}=; Path=/; Max-Age=0`);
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

  it.each([false, true])("accepts a public same-origin Vercel request after internal URL rewriting (renewal=%s)", async (renewal) => {
    vi.stubEnv("VERCEL", "1");
    const userId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const cookie = `${TENANT_SELECTION_COOKIE}=${await encodeTenantSelection({ principalId: userId, tenantId: "tenant-a", bearer: "old.fixture.jwt" })}`;
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", tenantId: "tenant-a", needsWorkProfile: false, workProfile: { role: "cs-manager" } });
    const response = await POST(new NextRequest("http://[::1]:51234/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json", cookie, host: "[::1]:51234", "x-forwarded-host": "app.spineworkspace.com", "x-forwarded-proto": "https", origin: "https://app.spineworkspace.com", "sec-fetch-site": "same-origin" },
      body: JSON.stringify({ credential, returnTo: "/workspace/my-work", ...(renewal ? { intent: "renewal", expectedUserId: userId, expectedWorkspaceId: "workspace-a", requestedTenantId: "tenant-a" } : {}) }),
    }));
    expect(response.status).toBe(200);
    expect(dependencies.verify).toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toContain("Secure");
    expect(response.headers.get("set-cookie")).not.toContain("Domain=");
    if (renewal) expect(dependencies.destination).toHaveBeenCalledWith(expect.any(String), "/workspace/my-work", "tenant-a", { allowProvisioning: false });
  });

  it.each([
    { origin: "https://evil.example" },
    { origin: "null" },
    { "sec-fetch-site": "cross-site" },
    { "x-forwarded-host": "app.spineworkspace.com,evil.example" },
    { "x-forwarded-host": "evil.example", origin: "https://evil.example" },
    { "x-forwarded-proto": "http" },
    { "x-forwarded-proto": "https,http" },
  ])("rejects unsafe public forwarding or CSRF before verification: %j", async (override) => {
    vi.stubEnv("VERCEL", "1");
    const response = await POST(new NextRequest("http://[::1]:51234/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json", host: "[::1]:51234", "x-forwarded-host": "app.spineworkspace.com", "x-forwarded-proto": "https", origin: "https://app.spineworkspace.com", "x-request-origin": "https://app.spineworkspace.com", ...override },
      body: JSON.stringify({ credential }),
    }));
    expect(response.status).toBe(403);
    expect(dependencies.verify).not.toHaveBeenCalled();
    expect(dependencies.destination).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("rejects cross-origin and simple-form session writes before credential verification", async () => {
    for (const headers of [
      { "content-type": "application/json", origin: "https://foreign.example" },
      { "content-type": "application/json", "sec-fetch-site": "cross-site" },
      { "content-type": "text/plain" },
    ]) {
      dependencies.verify.mockClear();
      const response = await POST(new NextRequest("https://app.example.test/api/auth/session", { method: "POST", headers, body: JSON.stringify({ credential }) }));
      expect([403, 415]).toContain(response.status);
      expect(dependencies.verify).not.toHaveBeenCalled();
      expect(response.headers.get("set-cookie")).toBeNull();
    }
  });

  it("returns verified organization choices without setting session cookies", async () => {
    dependencies.destination.mockRejectedValue(new WorkspaceEntryError("tenant_selection_required", 409, [{ id: "tenant-b", name: "Organization B" }]));
    const response = await POST(request());
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "tenant_selection_required", tenants: [{ id: "tenant-b", name: "Organization B" }] });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("forwards an explicit choice for membership verification and binds only the verified result", async () => {
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", needsWorkProfile: false, tenantId: "tenant-b", workProfile: { role: "founder" } });
    const response = await POST(new NextRequest("https://app.example.test/api/auth/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ credential, returnTo: "/workspace/my-work", requestedTenantId: "tenant-b" }) }));
    expect(dependencies.destination).toHaveBeenCalledWith(`Bearer ${credential}`, "/workspace/my-work", "tenant-b");
    const selection = response.cookies.get(TENANT_SELECTION_COOKIE);
    expect(selection).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    expect(await selectedTenantHint(new Headers({ cookie: `${TENANT_SELECTION_COOKIE}=${selection?.value}` }), `Bearer ${credential}`)).toBe("tenant-b");
  });

  it("reissues selection after same-principal renewal and does not reuse it for another account", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const oldCookie = await encodeTenantSelection({ principalId, tenantId: "tenant-b", bearer: "old.session.token" });
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", needsWorkProfile: false, tenantId: "tenant-b", workProfile: { role: "founder" } });
    const renewed = request(); renewed.headers.set("cookie", `${TENANT_SELECTION_COOKIE}=${oldCookie}`);
    const response = await POST(renewed);
    expect(dependencies.destination).toHaveBeenLastCalledWith(`Bearer ${credential}`, "/workspace/my-work", "tenant-b");
    expect(await selectedTenantHint(new Headers({ cookie: `${TENANT_SELECTION_COOKIE}=${response.cookies.get(TENANT_SELECTION_COOKIE)?.value}` }), `Bearer ${credential}`)).toBe("tenant-b");
    dependencies.verify.mockResolvedValue({ sub: "different-principal", exp: Math.floor(Date.now()/1000)+600 });
    const switched = request(); switched.headers.set("cookie", `${TENANT_SELECTION_COOKIE}=${oldCookie}`);
    await POST(switched);
    expect(dependencies.destination).toHaveBeenLastCalledWith(`Bearer ${credential}`, "/workspace/my-work", undefined);
  });

  it("discards a revoked inferred preference and reads remaining memberships without that hint", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const old = await encodeTenantSelection({ principalId, tenantId: "revoked-tenant", bearer: credential });
    const req = request(); req.headers.set("cookie", `${TENANT_SELECTION_COOKIE}=${old}`);
    dependencies.destination.mockRejectedValueOnce(new WorkspaceEntryError("workspace_identity_rejected", 403));
    dependencies.destination.mockRejectedValueOnce(new WorkspaceEntryError("tenant_selection_required", 409, [{ id: "tenant-other", name: "Other organization" }]));
    const response = await POST(req);
    expect(response.status).toBe(409);
    expect(dependencies.destination.mock.calls).toEqual([
      [`Bearer ${credential}`, "/workspace/my-work", "revoked-tenant"],
      [`Bearer ${credential}`, "/workspace/my-work"],
    ]);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("does not silently retry an explicit unauthorized organization choice", async () => {
    dependencies.destination.mockRejectedValue(new WorkspaceEntryError("workspace_identity_rejected", 403));
    const response = await POST(new NextRequest("https://app.example.test/api/auth/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ credential, requestedTenantId: "not-a-membership" }) }));
    expect(response.status).toBe(403);
    expect(dependencies.destination).toHaveBeenCalledOnce();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each([null, [], "invalid", { requestedTenantId: "bad\r\nvalue" }, { requestedTenantId: "bad\u0000value" }, { requestedTenantId: "bad\u001fvalue" }, { requestedTenantId: "bad\u007fvalue" }, { requestedTenantId: "t".repeat(201) }, { requestedTenantId: "  " }, { requestedTenantId: 12 }, { returnTo: 12 }])("rejects invalid body/selection before credential verification (%j)", async (body) => {
    const response = await POST(new NextRequest("https://app.example.test/api/auth/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
    expect(response.status).toBe(400);
    expect(dependencies.verify).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("does not set session or preference cookies for an expired credential", async () => {
    dependencies.verify.mockResolvedValue({ sub: "person", exp: Math.floor(Date.now()/1000)-1 });
    const response = await POST(request());
    expect(response.status).toBe(401);
    expect(dependencies.destination).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  function renewalRequest(extra: Record<string, unknown> = {}, cookie = selectionCookie) {
    const expectedUserId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    return new NextRequest("https://app.example.test/api/auth/session", { method: "POST", headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ credential, intent: "renewal", expectedUserId, expectedWorkspaceId: "workspace-selected", requestedTenantId: "tenant-selected", returnTo: "/workspace/my-work", ...extra }) });
  }

  it("renews only the same verified principal and selected membership without extending the JWT lifetime", async () => {
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", needsWorkProfile: false, tenantId: "tenant-selected", workProfile: { role: "founder", projectionId: "founderops" } });
    const response = await POST(renewalRequest());
    expect(response.status).toBe(200);
    expect(dependencies.destination).toHaveBeenCalledWith(`Bearer ${credential}`, "/workspace/my-work", "tenant-selected", { allowProvisioning: false });
    const body = await response.json();
    expect(body).toMatchObject({ authenticated: true, tenantId: "tenant-selected" });
    expect(body.expiresAt).toBe(JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).exp);
    for (const cookie of response.cookies.getAll()) {
      expect(cookie.maxAge).toBeGreaterThan(0);
      if (cookie.name === TENANT_SELECTION_COOKIE) expect(cookie.maxAge).toBe(30 * 24 * 60 * 60);
      else expect(cookie.maxAge).toBeLessThanOrEqual(body.expiresAt - Math.floor(Date.now() / 1000));
    }
    expect(await selectedTenantHint(new Headers({ cookie: `${TENANT_SELECTION_COOKIE}=${response.cookies.get(TENANT_SELECTION_COOKIE)?.value}` }), `Bearer ${credential}`)).toBe("tenant-selected");
  });

  it("refuses background account changes before membership lookup", async () => {
    const response = await POST(renewalRequest({ expectedUserId: "different-person" }));
    expect(response.status).toBe(401); expect(response.headers.get("set-cookie")).toBeNull();
    expect(dependencies.destination).not.toHaveBeenCalled();
  });

  it("cannot restart automatic renewal after logout removed signed continuity", async () => {
    const response = await POST(renewalRequest({}, ""));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "renewal_session_ended" });
    expect(dependencies.destination).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each([401, 403, 503])("requires the exact current Gateway workspace before setting a renewed cookie: %s", async status => {
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", tenantId: "tenant-selected" });
    dependencies.scope.mockResolvedValue({ ok: false, status });
    const response = await POST(renewalRequest());
    expect(response.status).toBe(status);
    expect(dependencies.scope).toHaveBeenCalledWith(credential, expect.objectContaining({ tenantId: "tenant-selected", workspaceId: "workspace-selected" }));
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("does not let a stale tab overwrite another tab's signed workspace selection", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const current = await encodeTenantSelection({ principalId, tenantId: "tenant-current", bearer: "other.tab.credential" });
    const req = renewalRequest();
    req.headers.set("cookie", `${TENANT_SELECTION_COOKIE}=${current}`);
    const response = await POST(req);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "renewal_selection_changed" });
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(dependencies.destination).not.toHaveBeenCalled();
  });

  it("renews when the signed current selection agrees with the mounted workspace", async () => {
    const principalId = JSON.parse(Buffer.from(credential.split(".")[1], "base64url").toString()).sub;
    const current = await encodeTenantSelection({ principalId, tenantId: "tenant-selected", bearer: "earlier.session.credential" });
    const req = renewalRequest();
    req.headers.set("cookie", `${TENANT_SELECTION_COOKIE}=${current}`);
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", tenantId: "tenant-selected" });
    const response = await POST(req);
    expect(response.status).toBe(200);
    expect(dependencies.destination).toHaveBeenCalledWith(`Bearer ${credential}`, "/workspace/my-work", "tenant-selected", { allowProvisioning: false });
  });

  it("does not overwrite a newer account sign-in with an earlier token response", async () => {
    const current = await encodeTenantSelection({ principalId: "newer-person", tenantId: "tenant-selected", bearer: "newer.person.credential" });
    const req = renewalRequest();
    req.headers.set("cookie", `${TENANT_SELECTION_COOKIE}=${current}`);
    const response = await POST(req);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "renewal_selection_changed" });
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(dependencies.destination).not.toHaveBeenCalled();
  });

  it("does not replace a revoked selected tenant during renewal", async () => {
    dependencies.destination.mockRejectedValue(new WorkspaceEntryError("workspace_identity_rejected", 403));
    const refused = await POST(renewalRequest());
    expect(refused.status).toBe(403); expect(refused.headers.get("set-cookie")).toBeNull();
    expect(dependencies.destination).toHaveBeenCalledOnce();
    dependencies.destination.mockResolvedValue({ returnTo: "/workspace/my-work", tenantId: "different-tenant" });
    const changed = await POST(renewalRequest());
    expect(changed.status).toBe(403); expect(changed.headers.get("set-cookie")).toBeNull();
  });

  it.each([{ expectedWorkspaceId: undefined }, { expectedWorkspaceId: "" }, { expectedUserId: undefined }, { requestedTenantId: undefined }, { expectedUserId: "" }, { intent: "unknown" }])("rejects incomplete renewal constraints before token verification: %j", async extra => {
    expect((await POST(renewalRequest(extra))).status).toBe(400);
    expect(dependencies.verify).not.toHaveBeenCalled();
  });

  it("refuses a JWT that expires while the verified membership read is in flight", async () => {
    const start = Date.now(); vi.useFakeTimers(); vi.setSystemTime(start);
    try {
      dependencies.verify.mockResolvedValue({ sub: "person", exp: Math.floor(start / 1000) + 5 });
      dependencies.destination.mockImplementation(async () => {
        vi.setSystemTime(start + 6000);
        return { returnTo: "/workspace/my-work", tenantId: "tenant-selected" };
      });
      const cookie = `${TENANT_SELECTION_COOKIE}=${await encodeTenantSelection({ principalId: "person", tenantId: "tenant-selected", bearer: "old.fixture.jwt" })}`;
      const response = await POST(renewalRequest({ expectedUserId: "person" }, cookie));
      expect(response.status).toBe(401); expect(response.headers.get("set-cookie")).toBeNull();
    } finally { vi.useRealTimers(); }
  });

  it("rejects a credential that the SDK does not validate", async () => {
    dependencies.verify.mockResolvedValue(null);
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
    const response = await DELETE(new NextRequest("https://app.test.spineworkspace.com/api/auth/session"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.cookies.getAll().map((cookie) => cookie.name).sort()).toEqual(
      ["iw_session", "DS", "DSR", "iw_onboarding", TENANT_SELECTION_COOKIE].sort()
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
      [TENANT_SELECTION_COOKIE, "fixture-selection"],
    ]);
    for (const cookie of (await DELETE(new NextRequest("https://app.test.spineworkspace.com/api/auth/session"))).cookies.getAll()) {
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
    const response = await DELETE(new NextRequest("http://localhost:3000/api/auth/session"));
    expect(response.cookies.getAll()).toHaveLength(5);
    for (const cookie of response.cookies.getAll()) expect(cookie.secure).toBe(false);
  });

  it("clears both shared-domain and old host-only sessions", async () => {
    vi.stubEnv("AUTH_COOKIE_DOMAIN", "test.spineworkspace.com");
    const response = await DELETE(new NextRequest("https://app.test.spineworkspace.com/api/auth/session"));
    expect(response.cookies.get("iw_session")?.domain).toBe("test.spineworkspace.com");
    expect(response.headers.get("set-cookie")).toContain("iw_session=; Path=/; Max-Age=0");
  });
});


describe("verified current session readback", () => {
  const request = () => new NextRequest("https://app.test.spineworkspace.com/api/auth/session", { headers: { cookie: `iw_session=fixture.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).toString("base64url")}.fixture` } });
  it("returns the exact current Gateway scope without returning the credential", async () => {
    dependencies.identity.mockResolvedValue({ status: 200, user: { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" } });
    const response = await GET(request()); expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ authenticated: true, userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a", expiresAt: expect.any(Number) });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
  it.each([401, 403, 503])("fails closed when the current owner returns %s", async status => {
    dependencies.identity.mockResolvedValue({ status, user: null }); const response = await GET(request());
    expect(response.status).toBe(status); expect(await response.json()).toEqual({ authenticated: false });
  });
  it("rejects cross-origin logout without expiring cookies", async () => {
    const response = await DELETE(new NextRequest("https://app.test.spineworkspace.com/api/auth/session", { method: "DELETE", headers: { origin: "https://attacker.test" } }));
    expect(response.status).toBe(403); expect(response.headers.get("set-cookie")).toBeNull();
  });
});
