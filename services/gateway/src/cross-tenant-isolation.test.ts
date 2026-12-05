const DatabaseSync = process.getBuiltinModule("node:sqlite")?.DatabaseSync as
  | (typeof import("node:sqlite"))["DatabaseSync"]
  | undefined;
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DatabaseSync as SqliteDatabase } from "node:sqlite";
import {
  CUSTOMER_ZERO_TENANT_ID,
  externalPrimaryWorkspaceId,
  findExternalWorkspace,
  findTenantPrimaryWorkspaceId,
  listPrincipalMemberships,
  type WorkspaceDb,
} from "./external-workspace";

const identity = vi.hoisted(() => ({ resolve: vi.fn() }));
// Only the credential→principal edge is replaced. Membership resolution, the
// active-tenant predicate and the cross-tenant guard below run as real code
// against the real SQL from src/. No token in this file is presented as a
// verified provider session.
vi.mock("./identity-principal", () => ({ resolveIdentityPrincipal: identity.resolve }));

import { resolveRequestAuthority } from "./request-authority";

/**
 * Same live D1 membership shape as external-workspace.test.ts (sql-migrations/
 * d1/023): email is unique per tenant, `principal_id` is the person, and
 * membership is many-to-many via UNIQUE(tenant_id, principal_id).
 */
const LIVE_TEST_D1_DDL = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', status TEXT NOT NULL DEFAULT 'active',
  settings TEXT NOT NULL DEFAULT '{}', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, tenant_id TEXT);
CREATE TABLE tenant_users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, principal_id TEXT NOT NULL,
  email TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, last_seen_at TEXT,
  UNIQUE(tenant_id, principal_id), UNIQUE(tenant_id, email));
CREATE TABLE workspaces (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'production', settings TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE tenant_spine_config (tenant_id TEXT PRIMARY KEY, domains TEXT, industry TEXT,
  department TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')), schema_version TEXT DEFAULT 'v1',
  connected_connectors TEXT DEFAULT '[]', subscription_tier TEXT DEFAULT 'free');
`;

function sqliteDb(): { raw: SqliteDatabase; db: WorkspaceDb } {
  if (!DatabaseSync) throw new Error("node:sqlite is unavailable");
  const raw = new DatabaseSync(":memory:");
  raw.exec(LIVE_TEST_D1_DDL);
  const db: WorkspaceDb = {
    async batch(statements) {
      raw.exec("BEGIN");
      try {
        const results: unknown[] = [];
        for (const statement of statements) results.push(await statement.run());
        raw.exec("COMMIT");
        return results;
      } catch (error) {
        raw.exec("ROLLBACK");
        throw error;
      }
    },
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          const params = args as Array<string | number | null>;
          return {
            async first<T>() {
              return (raw.prepare(sql).get(...params) as T | undefined) ?? null;
            },
            async all<T>() {
              return { results: raw.prepare(sql).all(...params) as T[] };
            },
            async run() {
              const result = raw.prepare(sql).run(...params);
              return { meta: { changes: Number(result.changes) } };
            },
          };
        },
      };
    },
  };
  return { raw, db };
}

const TENANT_A = "tenant-atlas";
const TENANT_B = "tenant-borealis";
const PRINCIPAL_A = "user-ada";
const PRINCIPAL_B = "user-grace";
/** Deliberately the same address in both tenants: uniqueness is per tenant. */
const SHARED_EMAIL = "shared@example.test";
const WORKSPACE_A = externalPrimaryWorkspaceId(TENANT_A);
const WORKSPACE_B = externalPrimaryWorkspaceId(TENANT_B);
const SEEDED_AT = "2026-01-01T00:00:00.000Z";

/** Two active tenants, one active member each, one primary workspace each. */
function seedTwoTenants(raw: SqliteDatabase): void {
  raw.exec(`
    INSERT INTO tenants (id, name, slug, created_at, updated_at) VALUES
      ('${TENANT_A}', 'Atlas', 'atlas', '${SEEDED_AT}', '${SEEDED_AT}'),
      ('${TENANT_B}', 'Borealis', 'borealis', '${SEEDED_AT}', '${SEEDED_AT}');
    INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at) VALUES
      ('mem-ada-atlas', '${TENANT_A}', '${PRINCIPAL_A}', '${SHARED_EMAIL}', 'Ada', 'owner', 'active', '${SEEDED_AT}', '${SEEDED_AT}'),
      ('mem-grace-borealis', '${TENANT_B}', '${PRINCIPAL_B}', '${SHARED_EMAIL}', 'Grace', 'member', 'active', '${SEEDED_AT}', '${SEEDED_AT}');
    INSERT INTO workspaces (id, tenant_id, name, created_at, updated_at) VALUES
      ('${WORKSPACE_A}', '${TENANT_A}', 'Atlas Primary', '${SEEDED_AT}', '${SEEDED_AT}'),
      ('${WORKSPACE_B}', '${TENANT_B}', 'Borealis Primary', '${SEEDED_AT}', '${SEEDED_AT}');
  `);
}

function seededDb(): { raw: SqliteDatabase; db: WorkspaceDb } {
  const fixture = sqliteDb();
  seedTwoTenants(fixture.raw);
  return fixture;
}

function authorityRequest(tenantId?: string): Request {
  return new Request("https://gateway.example.test/api/v1/workspaces", {
    headers: {
      authorization: "Bearer verified.fixture.signature",
      ...(tenantId ? { "x-tenant-id": tenantId } : {}),
    },
  });
}

describe.skipIf(!DatabaseSync)("cross-tenant isolation at the D1 authorization layer", () => {
  beforeEach(() => {
    identity.resolve.mockReset();
  });

  it("has no membership row for the other tenant, while the principal's own row is exact (positive control)", () => {
    const { raw } = seededDb();

    // Negative: principal A has no row in tenant B — the complete result set,
    // not a truthiness check.
    expect(
      raw
        .prepare(
          `SELECT id, tenant_id, principal_id, email, role, status
             FROM tenant_users WHERE tenant_id = ? AND principal_id = ? ORDER BY id`
        )
        .all(TENANT_B, PRINCIPAL_A)
    ).toEqual([]);

    // Positive control: the same principal on tenant A resolves to exactly one
    // durable row, so the empty result above is isolation, not a dead query.
    expect(
      raw
        .prepare(
          `SELECT id, tenant_id, principal_id, email, role, status
             FROM tenant_users WHERE tenant_id = ? AND principal_id = ? ORDER BY id`
        )
        .all(TENANT_A, PRINCIPAL_A)
    ).toEqual([
      {
        id: "mem-ada-atlas",
        tenant_id: TENANT_A,
        principal_id: PRINCIPAL_A,
        email: SHARED_EMAIL,
        role: "owner",
        status: "active",
      },
    ]);
  });

  it("lists only tenant A for principal A even though tenant B exists with its own members (positive control on both sides)", async () => {
    const { db } = seededDb();

    // Negative: tenant B is absent from principal A's memberships.
    const membershipsForA = await listPrincipalMemberships(db, PRINCIPAL_A);
    expect(membershipsForA).toEqual([{ tenantId: TENANT_A, role: "owner" }]);
    expect(membershipsForA.map((membership) => membership.tenantId)).not.toContain(TENANT_B);

    // Positive controls: tenant B is real and populated, and its own member
    // resolves to B — the filter is the principal, not a broken store.
    expect((await listPrincipalMemberships(db, PRINCIPAL_B))).toEqual([
      { tenantId: TENANT_B, role: "member" },
    ]);
    expect(
      await db
        .prepare("SELECT COUNT(*) AS n FROM tenant_users WHERE tenant_id = ?")
        .bind(TENANT_B)
        .first()
    ).toEqual({ n: 1 });
  });

  it("resolves each tenant's own workspace and returns no workspace from the other tenant (both directions)", async () => {
    const { raw, db } = seededDb();

    // Negative: tenant A's lookup must never return tenant B's workspace id.
    const resolvedForA = await findTenantPrimaryWorkspaceId(db, TENANT_A);
    expect(resolvedForA).toBe(WORKSPACE_A);
    expect(resolvedForA).not.toBe(WORKSPACE_B);

    // Positive controls: tenant B resolves to B's workspace, and each resolved
    // id is owned by the tenant it was asked about.
    expect(await findTenantPrimaryWorkspaceId(db, TENANT_B)).toBe(WORKSPACE_B);
    expect(resolvedForA).not.toBeNull();
    expect(
      raw.prepare("SELECT tenant_id FROM workspaces WHERE id = ?").get(String(resolvedForA))
    ).toEqual({ tenant_id: TENANT_A });
    expect(
      raw.prepare("SELECT tenant_id FROM workspaces WHERE id = ?").get(WORKSPACE_B)
    ).toEqual({ tenant_id: TENANT_B });
    // Sanity: the fixture does not accidentally share one workspace row.
    expect(WORKSPACE_A).not.toBe(WORKSPACE_B);
  });

  it("refuses a forged x-tenant-id outside the principal's memberships; same principal on its own tenant is authorized (positive control)", async () => {
    const { db } = seededDb();
    identity.resolve.mockResolvedValue({
      userId: PRINCIPAL_A,
      email: SHARED_EMAIL,
      tenantId: "",
      membershipTenantIds: [],
      roles: [],
      needsTenantSelection: false,
      surface: "spineworkspace-web",
    });

    // Negative: the real guard (resolveRequestAuthority) reads active D1
    // membership, not the caller's x-tenant-id. B is a real, active tenant;
    // principal A simply has no membership in it.
    expect(await resolveRequestAuthority(authorityRequest(TENANT_B), { DB: db })).toEqual({
      ok: false,
      status: 403,
      code: "TENANT_MISMATCH",
      message: "Tenant mismatch",
    });

    // Positive control: the identical request naming the principal's own
    // tenant is authorized, with the stored role — the endpoint rejects the
    // forged selection, not everyone.
    expect(await resolveRequestAuthority(authorityRequest(TENANT_A), { DB: db })).toEqual({
      ok: true,
      userId: PRINCIPAL_A,
      tenantId: TENANT_A,
      role: "owner",
      email: SHARED_EMAIL,
      needsTenantSelection: false,
    });

    // Second positive control: B's own member can select B, so the denial is
    // scoped to membership rather than to the tenant id string.
    identity.resolve.mockResolvedValue({
      userId: PRINCIPAL_B,
      email: SHARED_EMAIL,
      tenantId: "",
      membershipTenantIds: [],
      roles: [],
      needsTenantSelection: false,
      surface: "spineworkspace-web",
    });
    expect(await resolveRequestAuthority(authorityRequest(TENANT_B), { DB: db })).toEqual({
      ok: true,
      userId: PRINCIPAL_B,
      tenantId: TENANT_B,
      role: "member",
      email: SHARED_EMAIL,
      needsTenantSelection: false,
    });
  });

  it("keeps email uniqueness per tenant: the same address exists in both tenants, duplicates inside one tenant are refused (positive control: distinct address accepted)", async () => {
    const { raw, db } = seededDb();

    // Negative: the same email must not be readable as a single global
    // membership; it resolves to two independent tenant memberships.
    expect(
      raw
        .prepare(
          "SELECT tenant_id, principal_id FROM tenant_users WHERE email = ? ORDER BY tenant_id"
        )
        .all(SHARED_EMAIL)
    ).toEqual([
      { tenant_id: TENANT_A, principal_id: PRINCIPAL_A },
      { tenant_id: TENANT_B, principal_id: PRINCIPAL_B },
    ]);

    // Positive controls: each membership resolves to its own tenant, and a
    // distinct email is accepted in tenant A.
    expect(await listPrincipalMemberships(db, PRINCIPAL_A)).toEqual([
      { tenantId: TENANT_A, role: "owner" },
    ]);
    expect(await listPrincipalMemberships(db, PRINCIPAL_B)).toEqual([
      { tenantId: TENANT_B, role: "member" },
    ]);
    raw
      .prepare(
        `INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'member', 'active', ?, ?)`
      )
      .run(
        "mem-other-atlas",
        TENANT_A,
        "user-other",
        "other@example.test",
        "Other",
        SEEDED_AT,
        SEEDED_AT
      );
    expect(await listPrincipalMemberships(db, "user-other")).toEqual([
      { tenantId: TENANT_A, role: "member" },
    ]);

    // Negative: uniqueness still holds *within* a tenant — the same email
    // cannot be added twice to tenant A.
    expect(() =>
      raw
        .prepare(
          `INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'member', 'active', ?, ?)`
        )
        .run(
          "mem-duplicate-atlas",
          TENANT_A,
          "user-duplicate",
          SHARED_EMAIL,
          "Duplicate",
          SEEDED_AT,
          SEEDED_AT
        )
    ).toThrow(/UNIQUE constraint failed/);
    expect(
      raw
        .prepare("SELECT COUNT(*) AS n FROM tenant_users WHERE tenant_id = ? AND email = ?")
        .get(TENANT_A, SHARED_EMAIL)
    ).toEqual({ n: 1 });
  });

  it("does not pick a default tenant for a multi-tenant principal; single-membership principal still resolves (positive control)", async () => {
    const { raw, db } = seededDb();
    raw.exec(`
      INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at) VALUES
        ('mem-both-atlas', '${TENANT_A}', 'user-both', 'both@example.test', 'Both', 'member', 'active', '${SEEDED_AT}', '${SEEDED_AT}'),
        ('mem-both-borealis', '${TENANT_B}', 'user-both', 'both@example.test', 'Both', 'admin', 'active', '${SEEDED_AT}', '${SEEDED_AT}');
    `);

    // Negative: two active memberships and no selection must not fall back to
    // the first row or to Customer Zero.
    expect(await findExternalWorkspace(db, "user-both")).toBeNull();
    expect(CUSTOMER_ZERO_TENANT_ID).not.toBe(TENANT_A);
    expect(CUSTOMER_ZERO_TENANT_ID).not.toBe(TENANT_B);
    expect(
      (await listPrincipalMemberships(db, "user-both"))
        .map((membership) => membership.tenantId)
        .sort()
    ).toEqual([TENANT_A, TENANT_B]);

    // Positive control: a principal with exactly one membership still gets
    // that membership — null above means ambiguity, not an empty lookup.
    expect(await findExternalWorkspace(db, PRINCIPAL_A)).toEqual({
      tenantId: TENANT_A,
      role: "owner",
    });
    expect(await findExternalWorkspace(db, PRINCIPAL_B)).toEqual({
      tenantId: TENANT_B,
      role: "member",
    });
  });

});
