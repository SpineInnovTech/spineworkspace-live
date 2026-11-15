import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { requireMarketplaceBffAuth } from "./gateway-bff";
import { POST as startInstallation } from "@/app/api/marketplace/installations/route";

// Deliberately not a verified JWT. Only Gateway responses may supply identity;
// decoding this misleading subject must never authorize a fallback.
const payload = Buffer.from(JSON.stringify({ sub: "unverified-subject", exp: 4_000_000_000 })).toString("base64url");
const bearer = `Bearer header.${payload}.sig`;
const actor = {
  actor_id: "verified-person", actor_type: "human", tenant_id: "verified-tenant",
  workspace_id: "verified-workspace", roles: ["member"],
};
const newIdentity = {
  user: { id: actor.actor_id, role: "member" },
  tenant: null, tenant_id: null, needsTenantSelection: false,
};
const existingIdentity = {
  ...newIdentity, tenant: { id: actor.tenant_id }, tenant_id: actor.tenant_id,
};
type Call = { path: string; method: string; headers: Headers; body: unknown };
let calls: Call[];
let identityResponse: () => Response;
let actorResponse: () => Response;
let provisionResponse: () => Response;

beforeEach(() => {
  calls = [];
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.example.test");
  vi.stubEnv("IW_INTERNAL_API_KEY", "must-not-replace-the-user");
  identityResponse = () => Response.json(newIdentity);
  actorResponse = () => Response.json(actor);
  provisionResponse = () => Response.json({ tenant_id: actor.tenant_id, workspace_id: actor.workspace_id, created: true }, { status: 201 });
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const call = {
      path: new URL(input instanceof Request ? input.url : String(input)).pathname,
      method: init?.method ?? "GET", headers: new Headers(init?.headers),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    };
    calls.push(call);
    if (call.path === "/api/v1/auth/me") return identityResponse();
    if (call.path === "/api/v1/workbench/actor") return actorResponse();
    if (call.path === "/api/v1/onboarding/workspace") return provisionResponse();
    if (call.path === "/api/v1/marketplace/installations") return Response.json({
      installationId: "installation", installationAttemptId: "attempt", nextStep: "identity_required",
    }, { status: 201 });
    return Response.json({ error: "unexpected_request" }, { status: 500 });
  }));
});

afterEach(() => {
  for (const call of calls) expect(call.headers.get("authorization")).toBe(bearer);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function request() {
  return new NextRequest("https://app.spineworkspace.com/api/marketplace/installations", {
    method: "POST", headers: { authorization: bearer, "x-tenant-id": "forged-tenant" },
    body: JSON.stringify({ channel: "notion", externalInstallationId: "external", returnUrl: "https://app.spineworkspace.com/", tenantId: "forged-tenant" }),
  });
}
const resolve = () => requireMarketplaceBffAuth(request(), { provisionWorkspaceIfMissing: true });
const paths = () => calls.map((call) => call.path);

describe("Marketplace verified new-user provisioning", () => {
  it("requires verified no-tenant identity, then provision and matching actor re-resolution", async () => {
    expect(await resolve()).toEqual({
      ok: true, bearer, tenantId: actor.tenant_id, actorId: actor.actor_id, workspaceId: actor.workspace_id,
    });
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/onboarding/workspace", "/api/v1/workbench/actor"]);
    expect(calls[1].method).toBe("POST");
    expect(calls[1].body).toEqual({});
    expect(calls.every((call) => call.headers.get("x-tenant-id") === null)).toBe(true);
  });

  it.each([401, 403, 503])("keeps identity failure %s terminal", async (status) => {
    identityResponse = () => Response.json({ error: "identity_refused" }, { status });
    expect(await resolve()).toEqual({ ok: false, status, error: "identity_refused" });
    expect(paths()).toEqual(["/api/v1/auth/me"]);
  });

  it.each([401, 403, 503])("never provisions after an existing user's actor failure %s", async (status) => {
    identityResponse = () => Response.json(existingIdentity);
    actorResponse = () => Response.json({ error: "actor_refused" }, { status });
    expect(await resolve()).toEqual({ ok: false, status: 401, error: "session_not_resolved" });
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/workbench/actor"]);
  });

  it("uses an existing verified membership without provisioning", async () => {
    identityResponse = () => Response.json(existingIdentity);
    expect(await resolve()).toMatchObject({ ok: true, actorId: actor.actor_id, tenantId: actor.tenant_id, workspaceId: actor.workspace_id });
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/workbench/actor"]);
  });

  it.each([
    null, {}, { user: newIdentity.user },
    { ...newIdentity, tenant_id: undefined },
    { ...newIdentity, tenant: undefined },
    { ...newIdentity, needsTenantSelection: undefined },
    { ...newIdentity, user: { id: "" } },
  ])("never infers permission to provision from incomplete identity: %j", async (body) => {
    identityResponse = () => Response.json(body);
    expect(await resolve()).toEqual({ ok: false, status: 502, error: "identity_unavailable" });
    expect(paths()).toEqual(["/api/v1/auth/me"]);
  });

  it("requires explicit tenant selection instead of provisioning an ambiguous identity", async () => {
    identityResponse = () => Response.json({ ...newIdentity, needsTenantSelection: true, tenants: [] });
    expect(await resolve()).toEqual({ ok: false, status: 409, error: "tenant_selection_required" });
    expect(paths()).toEqual(["/api/v1/auth/me"]);
  });

  it.each(["host", "Host"])("does not provision for a %s session", async (role) => {
    identityResponse = () => Response.json({ ...newIdentity, user: { id: "host", role } });
    expect(await resolve()).toEqual({ ok: false, status: 403, error: "human_session_required" });
    expect(paths()).toEqual(["/api/v1/auth/me"]);
  });

  it.each([401, 403, 503])("keeps provisioning failure %s terminal", async (status) => {
    provisionResponse = () => Response.json({ error: "provisioning_refused" }, { status });
    expect(await resolve()).toEqual({ ok: false, status, error: "provisioning_refused" });
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/onboarding/workspace"]);
  });

  it.each([null, {}, { tenant_id: actor.tenant_id }, { tenant_id: " ", workspace_id: actor.workspace_id }])("rejects an invalid provisioning success without invented scope: %j", async (body) => {
    provisionResponse = () => Response.json(body, { status: 201 });
    expect(await resolve()).toEqual({ ok: false, status: 502, error: "workspace_not_started" });
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/onboarding/workspace"]);
  });

  it.each([401, 403, 503])("fails closed on actor re-resolution failure %s after genuine provisioning", async (status) => {
    actorResponse = () => Response.json({ error: "actor_unresolved" }, { status });
    expect(await resolve()).toEqual({ ok: false, status: 401, error: "session_not_resolved" });
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/onboarding/workspace", "/api/v1/workbench/actor"]);
  });

  it.each(["actor_id", "tenant_id", "workspace_id"])("rejects a changed %s on re-resolution", async (field) => {
    actorResponse = () => Response.json({ ...actor, [field]: "different-context" });
    expect(await resolve()).toEqual({ ok: false, status: 403, error: "identity_context_mismatch" });
    expect(calls).toHaveLength(3);
  });

  it("allows the existing installations route only after the verified provisioning sequence", async () => {
    const response = await startInstallation(request());
    expect(response.status).toBe(201);
    expect(paths()).toEqual(["/api/v1/auth/me", "/api/v1/onboarding/workspace", "/api/v1/workbench/actor", "/api/v1/marketplace/installations"]);
    expect(calls[3].headers.get("x-tenant-id")).toBe(actor.tenant_id);
    expect(calls[3].body).not.toHaveProperty("tenantId");
    expect(await response.json()).toMatchObject({ installationId: "installation", tenantId: actor.tenant_id });
  });

  it("does not start an installation when re-resolution remains denied", async () => {
    actorResponse = () => Response.json({ error: "membership_required" }, { status: 403 });
    const response = await startInstallation(request());
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "session_not_resolved" });
    expect(paths()).not.toContain("/api/v1/marketplace/installations");
  });
});
