import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const boundary = vi.hoisted(() => ({
  identity: vi.fn(),
  headers: new Headers(),
  env: {} as Record<string, unknown>,
}));
vi.mock("next/headers", () => ({ headers: async () => boundary.headers }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: async () => ({ env: boundary.env }) }));
vi.mock("../../../../../../services/gateway/src/identity-principal", () => ({ resolveIdentityPrincipal: boundary.identity }));
vi.mock("../../../../../../services/gateway/src/lib/safe-error", () => ({ internalErrorResponse: () => Response.json({ error: "unavailable" }, { status: 503 }) }));
vi.mock("../../../../../../services/gateway/src/lib/jwt", () => ({ signJWT: vi.fn(), verifyJWT: vi.fn() }));
vi.mock("../../../../../../services/gateway/src/effective-config-boot", async (original) => ({
  ...await original<typeof import("../../../../../../services/gateway/src/effective-config-boot")>(),
  resolveIdentityProjectIdForRuntime: () => null,
}));

import { routeAuthRequest } from "../../../../../../services/gateway/src/auth";
import gateway, { type Env } from "../../../../../../services/gateway/src/index";
import { encodeTenantSelection, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { resolvePostAuthDestination } from "@/lib/auth/post-auth-destination";
import { decodeOnboardingState, ONBOARDING_COOKIE } from "@/lib/onboarding/server-state";
import { POST } from "./route";

/** Real BFF, selected-tenant transport, Gateway auth handlers, and SQLite SQL.
 * Only identity/provider and Worker request-context boundaries are fixtures. */
describe("selected organization through profile setup", () => {
  let raw: DatabaseSync;
  let requests: Request[];
  let actorReply: { status: number; body: unknown } | undefined;
  const bearer = "Bearer verified.fixture.signature";
  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.example.test");
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-onboarding-secret-at-least-thirty-two-characters");
    vi.stubEnv("PLAYWRIGHT", undefined);
    boundary.headers = new Headers();
    boundary.identity.mockResolvedValue({ userId: "person", email: "test@example.test", tenantId: "", membershipTenantIds: [], roles: [], needsTenantSelection: false });
    raw = new DatabaseSync(":memory:");
    raw.exec(`CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT, slug TEXT, plan TEXT, status TEXT NOT NULL DEFAULT 'active');
      CREATE TABLE tenant_users (id TEXT, principal_id TEXT, tenant_id TEXT, email TEXT, name TEXT, role TEXT, status TEXT, metadata TEXT, updated_at TEXT);
      CREATE TABLE workspaces (id TEXT PRIMARY KEY, tenant_id TEXT, created_at TEXT);
      INSERT INTO tenants(id,name,slug,plan) VALUES ('tenant-a','Organization A','a','free'), ('tenant-b','Organization B','b','free');
      INSERT INTO workspaces VALUES ('workspace-a','tenant-a','2026-01-01'), ('workspace-b','tenant-b','2026-01-01');
      INSERT INTO tenant_users VALUES ('membership-a','person','tenant-a','test@example.test','Person','member','active','{"work_profile":{"role":"cs-manager"}}',NULL),
      ('membership-b','person','tenant-b','test@example.test','Person','admin','active','{}',NULL);`);
    const statement = (sql: string, params: unknown[] = []) => ({
      bind: (...args: unknown[]) => statement(sql, args),
      async all<T>() { return { results: raw.prepare(sql).all(...params as string[]) as T[] }; },
      async first<T>() { return raw.prepare(sql).get(...params as string[]) as T ?? null; },
      async run() { return { meta: { changes: Number(raw.prepare(sql).run(...params as string[]).changes) } }; },
    });
    const env = { NEON_AUTH_URL: "https://auth.example.test/neondb/auth", DB: { prepare: (sql: string) => statement(sql) },
      ENVIRONMENT: "test", ALLOWED_ORIGINS: "https://app.example.test",
      RATE_LIMITS: { get: async () => "0", put: async () => undefined },
      TENANT_RATE_LIMITER: { limit: async () => ({ success: true }) },
    } as unknown as Env;
    requests = [];
    actorReply = undefined;
    boundary.env = { GATEWAY: { fetch: async (request: Request) => {
      requests.push(request.clone());
      // Profile endpoints use the real auth handler; workspace confirmation
      // now also calls the real authenticated Gateway actor route. Do not
      // replace that membership/workspace check with a fabricated actor.
      const path = new URL(request.url).pathname;
      if (path.startsWith("/api/v1/auth/")) return routeAuthRequest(request, env);
      const response = await gateway.fetch(request, env, { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as unknown as ExecutionContext);
      if (path === "/api/v1/workbench/actor") {
        actorReply = { status: response.status, body: await response.clone().json() };
      }
      return response;
    } } };
  });
  afterEach(() => { raw.close(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

  async function requestWithSelection(value?: string) {
    const selection = value ?? await encodeTenantSelection({ principalId: "person", tenantId: "tenant-b", bearer });
    boundary.headers = new Headers({ cookie: `iw_session=verified.fixture.signature; ${TENANT_SELECTION_COOKIE}=${selection}`, "content-type": "application/json" });
    return new NextRequest("https://app.example.test/api/onboarding/start-workspace", {
      method: "POST", headers: boundary.headers, body: JSON.stringify({ role: "sales-manager", industry: "saas", organization: "Personal display preference" }),
    });
  }

  it("keeps the selected organization from login through profile save, fresh confirmation, and workspace destination", async () => {
    const next = "/workspace/work/sales/dashboard?filter=mine#today";
    expect(await resolvePostAuthDestination(bearer, next, "tenant-b")).toMatchObject({
      tenantId: "tenant-b", needsWorkProfile: true, returnTo: `/onboarding/welcome?next=${encodeURIComponent(next)}`,
    });
    const beforeA = raw.prepare("SELECT * FROM tenant_users WHERE tenant_id='tenant-a'").get();
    const response = await POST(await requestWithSelection());
    expect(response.status, JSON.stringify(actorReply)).toBe(200);
    expect(actorReply).toMatchObject({ status: 200, body: {
      actor_id: "person", tenant_id: "tenant-b", workspace_id: "workspace-b", roles: ["admin"],
    } });
    expect(await response.json()).toMatchObject({ tenantId: "tenant-b", workProfile: { role: "sales-manager", projectionId: "sales", industry: "saas" }, next: "/workspace/work/sales/dashboard" });
    const state = await decodeOnboardingState(response.cookies.get(ONBOARDING_COOKIE)?.value);
    expect(state).toMatchObject({ principalId: "person", tenantId: "tenant-b", profileReady: true, completed: false });
    expect(raw.prepare("SELECT * FROM tenant_users WHERE tenant_id='tenant-a'").get()).toEqual(beforeA);
    expect(requests.map((request) => [new URL(request.url).pathname, request.headers.get("x-tenant-id")])).toEqual([
      ["/api/v1/auth/me", "tenant-b"], ["/api/v1/auth/update", "tenant-b"], ["/api/v1/auth/me", "tenant-b"],
      ["/api/v1/workbench/actor", "tenant-b"], ["/api/v1/workspace/initial-data", "tenant-b"],
    ]);
    expect(await resolvePostAuthDestination(bearer, next, "tenant-b")).toMatchObject({ tenantId: "tenant-b", needsWorkProfile: false, returnTo: next });
  });

  it("rechecks membership revocation before profile setup and does not set completion progress", async () => {
    const request = await requestWithSelection();
    raw.exec("UPDATE tenant_users SET status='revoked' WHERE tenant_id='tenant-b'");
    const before = raw.prepare("SELECT * FROM tenant_users ORDER BY tenant_id").all();
    const response = await POST(request);
    expect(response.status).toBe(403);
    expect(response.cookies.get(ONBOARDING_COOKIE)).toBeUndefined();
    expect(raw.prepare("SELECT * FROM tenant_users ORDER BY tenant_id").all()).toEqual(before);
  });

  it("cannot complete setup from a forged preference when multiple memberships remain", async () => {
    const before = raw.prepare("SELECT * FROM tenant_users ORDER BY tenant_id").all();
    const response = await POST(await requestWithSelection("forged.preference"));
    expect(response.status).toBe(409);
    expect(response.cookies.get(ONBOARDING_COOKIE)).toBeUndefined();
    expect(raw.prepare("SELECT * FROM tenant_users ORDER BY tenant_id").all()).toEqual(before);
    expect(requests[0].headers.get("x-tenant-id")).toBeNull();
  });

  it("does not invent a selected workspace or borrow another tenant's workspace when confirmation cannot resolve it", async () => {
    raw.exec("DELETE FROM workspaces WHERE tenant_id='tenant-b'");
    const beforeA = raw.prepare("SELECT * FROM tenant_users WHERE tenant_id='tenant-a'").get();
    const response = await POST(await requestWithSelection());
    expect(response.status).toBe(503);
    expect(actorReply).toMatchObject({ status: 409, body: { code: "WORKSPACE_UNRESOLVED" } });
    expect(response.cookies.get(ONBOARDING_COOKIE)).toBeUndefined();
    expect(raw.prepare("SELECT * FROM tenant_users WHERE tenant_id='tenant-a'").get()).toEqual(beforeA);
    expect(raw.prepare("SELECT id, tenant_id FROM workspaces").all()).toEqual([{ id: "workspace-a", tenant_id: "tenant-a" }]);
    expect(requests.some((request) => new URL(request.url).pathname === "/api/v1/onboarding/workspace")).toBe(false);
  });
});
