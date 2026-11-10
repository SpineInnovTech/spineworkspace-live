/** Real Gateway routing/membership SQL; IdP and target runtime are fixtures. */
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import gateway, { type Env } from "./index";
import { resetEffectiveConfigBootForTests } from "./effective-config-boot";
const identity = vi.hoisted(() => ({ resolve: vi.fn() }));
vi.mock("./identity-principal", () => ({ resolveIdentityPrincipal: identity.resolve }));
describe("Gateway authenticated Twin forwarding", () => {
  let raw: DatabaseSync, env: Env, tenant: string, principal: string;
  const target = vi.fn(async (_request: Request) => Response.json({ owner: true }));
  const ctx = {
    waitUntil: vi.fn(),
    passThroughOnException: vi.fn(),
  } as unknown as ExecutionContext;
  beforeEach(() => {
    resetEffectiveConfigBootForTests();
    vi.clearAllMocks();
    tenant = randomUUID();
    principal = randomUUID();
    raw = new DatabaseSync(":memory:");
    raw.exec(`CREATE TABLE tenants(id TEXT PRIMARY KEY,name TEXT,slug TEXT,plan TEXT,status TEXT,settings TEXT,metadata TEXT,created_at TEXT,updated_at TEXT);
      CREATE TABLE tenant_users(id TEXT PRIMARY KEY,tenant_id TEXT,principal_id TEXT,email TEXT,name TEXT,role TEXT,status TEXT,metadata TEXT,created_at TEXT,updated_at TEXT);
      CREATE TABLE workspaces(id TEXT PRIMARY KEY,tenant_id TEXT,name TEXT,type TEXT,settings TEXT,created_at TEXT,updated_at TEXT);`);
    raw
      .prepare(
        "INSERT INTO tenants(id,name,slug,plan,status) VALUES (?,'Fixture',?,'free','active')"
      )
      .run(tenant, tenant);
    raw
      .prepare(
        "INSERT INTO tenant_users(id,tenant_id,principal_id,email,name,role,status,metadata) VALUES (?,?,?,'user@example.test','User','member','active','{}')"
      )
      .run(randomUUID(), tenant, principal);
    raw
      .prepare("INSERT INTO workspaces(id,tenant_id,name) VALUES (?,?, 'Workspace')")
      .run(`workspace-${tenant}`, tenant);
    const stmt = (sql: string, params: any[] = []): any => ({
      bind: (...values: any[]) => stmt(sql, values),
      first: async () => raw.prepare(sql).get(...params) ?? null,
      all: async () => ({ results: raw.prepare(sql).all(...params) }),
      run: async () => ({ meta: { changes: Number(raw.prepare(sql).run(...params).changes) } }),
    });
    env = {
      ENVIRONMENT: "test",
      DESCOPE_PROJECT_ID: "fixture-project",
      DESCOPE_MANAGEMENT_KEY: "fixture-management",
      ALLOWED_ORIGINS: "https://app.spineworkspace.com",
      DB: { prepare: (sql: string) => stmt(sql) },
      TENANT_RATE_LIMITER: { limit: async () => ({ success: true }) },
      RATE_LIMITS: { get: vi.fn(async () => "0"), put: vi.fn() },
      AGENT_RUNTIME: { fetch: target },
      GATEWAY_CONNECTOR_AUTH_SECRET: "local-only-runtime-assertion",
    } as unknown as Env;
    identity.resolve.mockResolvedValue({
      userId: principal,
      email: "user@example.test",
      tenantId: tenant,
      membershipTenantIds: [tenant],
      roles: ["member"],
      needsTenantSelection: false,
      surface: "spineworkspace-web",
    });
  });
  afterEach(() => raw.close());
  const get = (extra: Record<string, string> = {}) =>
    gateway.fetch(
      new Request("https://gateway.test.spineworkspace.com/api/v1/cognitive/twin/state", {
        headers: {
          authorization: "Bearer verified-fixture",
          origin: "https://app.spineworkspace.com",
          ...extra,
        },
      }),
      env,
      ctx
    );
  it("sets private assertion and identity after verifying current membership", async () => {
    const res = await get({
      "cf-worker": "forged-worker",
      "x-iw-gateway-auth": "forged-secret",
      "x-user-role": "owner",
    });
    expect(res.status).toBe(200);
    const req = target.mock.calls[0]![0];
    expect(new URL(req.url).pathname).toBe(`/v1/twin/${principal}/state`);
    expect(req.headers.get("cf-worker")).toBe("spineworkspace-gateway");
    expect(req.headers.get("x-iw-gateway-auth")).toBe("local-only-runtime-assertion");
    expect(req.headers.get("x-tenant-id")).toBe(tenant);
    expect(req.headers.get("x-user-id")).toBe(principal);
    expect(req.headers.get("x-user-role")).toBe("member");
  });
  it("does not forward when the service assertion is missing", async () => {
    delete env.GATEWAY_CONNECTOR_AUTH_SECRET;
    expect((await get()).status).toBe(503);
    expect(target).not.toHaveBeenCalled();
  });
  it("does not forward a revoked participant", async () => {
    raw.prepare("UPDATE tenant_users SET status='revoked' WHERE principal_id=?").run(principal);
    expect((await get()).status).toBe(403);
    expect(target).not.toHaveBeenCalled();
  });
});
