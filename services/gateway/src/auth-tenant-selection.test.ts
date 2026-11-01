import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const identity = vi.hoisted(() => ({ resolve: vi.fn() }));
vi.mock("./identity-principal", () => ({ resolveIdentityPrincipal: identity.resolve }));
// These runtime edges are unrelated to membership selection. No JWT, signing,
// audit, or bootstrap result below is presented as live provider verification.
vi.mock("./lib/safe-error", () => ({ internalErrorResponse: () => Response.json({ error: "unavailable" }, { status: 503 }) }));
vi.mock("./lib/jwt", () => ({ signJWT: vi.fn(), verifyJWT: vi.fn() }));
vi.mock("./effective-config-boot", () => ({ resolveIdentityProjectIdForRuntime: () => null }));

import { routeAuthRequest } from "./auth";
import { resolveRequestAuthority } from "./request-authority";
import type { Env } from "./index";

describe("Neon organization selection against active durable membership", () => {
  let raw: DatabaseSync;
  let env: Env;
  beforeEach(() => {
    raw = new DatabaseSync(":memory:");
    raw.exec(`CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT, slug TEXT, plan TEXT);
      CREATE TABLE tenant_users (id TEXT, principal_id TEXT, tenant_id TEXT, email TEXT, name TEXT, role TEXT, status TEXT, metadata TEXT);`);
    raw.exec(`INSERT INTO tenants VALUES ('tenant-a', 'Organization A', 'a', 'free'), ('tenant-b', 'Organization B', 'b', 'free'), ('tenant-c', 'Unrelated', 'c', 'free');
      INSERT INTO tenant_users VALUES ('membership-a','person','tenant-a','test@example.test','Person','member','active','{}'),
      ('membership-b','person','tenant-b','test@example.test','Person','admin','active','{"work_profile":{"role":"sales-manager"}}'),
      ('membership-c','someone-else','tenant-c','other@example.test','Other','owner','active','{}');`);
    const statement = (sql: string, params: unknown[] = []) => ({
      bind: (...args: unknown[]) => statement(sql, args),
      async all<T>() { return { results: raw.prepare(sql).all(...params as string[]) as T[] }; },
      async first<T>() { return raw.prepare(sql).get(...params as string[]) as T ?? null; },
      async run() { throw new Error("Selection must never write membership"); },
    });
    env = { NEON_AUTH_URL: "https://auth.example.test/neondb/auth", DB: { prepare: (sql: string) => statement(sql) } } as unknown as Env;
    identity.resolve.mockResolvedValue({ userId: "person", email: "test@example.test", tenantId: "", membershipTenantIds: [], roles: [], needsTenantSelection: false, surface: "spineworkspace-web" });
  });
  afterEach(() => { raw.close(); vi.clearAllMocks(); });
  const request = (tenant?: string) => new Request("https://gateway.example.test/api/v1/auth/me", { headers: { authorization: "Bearer verified.fixture.signature", ...(tenant ? { "x-tenant-id": tenant } : {}) } });

  it("returns only this principal's active organization choices without selecting the first row", async () => {
    const response = await routeAuthRequest(request(), env);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ tenant_id: null, needsTenantSelection: true, tenants: [{ id: "tenant-a", name: "Organization A" }, { id: "tenant-b", name: "Organization B" }] });
  });

  it("uses the selected membership's stored role/profile for identity and request authority", async () => {
    const response = await routeAuthRequest(request("tenant-b"), env);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ tenant_id: "tenant-b", needsTenantSelection: false, user: { id: "person", role: "admin" }, work_profile: { role: "sales-manager" } });
    expect(await resolveRequestAuthority(request("tenant-b"), env)).toMatchObject({ ok: true, tenantId: "tenant-b", role: "admin", userId: "person" });
  });

  it("rejects an unrelated choice and rechecks revocation on every read", async () => {
    expect((await routeAuthRequest(request("tenant-c"), env)).status).toBe(403);
    raw.exec("UPDATE tenant_users SET status='revoked' WHERE tenant_id='tenant-b'");
    expect((await routeAuthRequest(request("tenant-b"), env)).status).toBe(403);
    expect(await resolveRequestAuthority(request("tenant-b"), env)).toMatchObject({ ok: false, status: 403 });
    const choices = await (await routeAuthRequest(request(), env)).json();
    expect(choices).toMatchObject({ tenant_id: "tenant-a", needsTenantSelection: false });
  });

  it("does not authorize a colliding legacy membership id bound to another principal", async () => {
    raw.exec("DELETE FROM tenant_users WHERE principal_id='person'; UPDATE tenant_users SET id='person' WHERE tenant_id='tenant-c'");
    expect((await routeAuthRequest(request("tenant-c"), env)).status).toBe(403);
    expect(await resolveRequestAuthority(request("tenant-c"), env)).toMatchObject({ ok: false, status: 403 });
  });

  it("retains true legacy rows only when the explicit principal binding is absent", async () => {
    raw.exec("DELETE FROM tenant_users WHERE principal_id='person'; UPDATE tenant_users SET id='person', principal_id=NULL WHERE tenant_id='tenant-c'");
    expect((await routeAuthRequest(request("tenant-c"), env)).status).toBe(200);
    expect(await resolveRequestAuthority(request("tenant-c"), env)).toMatchObject({ ok: true, tenantId: "tenant-c", role: "owner" });
  });

  it("fails closed for rejected identity and unavailable membership store", async () => {
    identity.resolve.mockResolvedValueOnce(null);
    expect((await routeAuthRequest(request(), env)).status).toBe(401);
    expect((await routeAuthRequest(request("tenant-b"), { ...env, DB: undefined } as unknown as Env)).status).toBe(503);
  });
});
