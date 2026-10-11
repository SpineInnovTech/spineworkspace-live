const DatabaseSync = process.getBuiltinModule("node:sqlite")?.DatabaseSync as
  | (typeof import("node:sqlite"))["DatabaseSync"]
  | undefined;
import { describe, expect, it } from "vitest";
import type { DatabaseSync as SqliteDatabase } from "node:sqlite";
import {
  CUSTOMER_ZERO_TENANT_ID,
  externalPrimaryWorkspaceId,
  externalWorkspaceTenantId,
  findTenantPrimaryWorkspaceId,
  listPrincipalMemberships,
  provisionExternalWorkspace,
  type WorkspaceDb,
} from "./external-workspace";

/**
 * Membership shape after sql-migrations/d1/023. `name` stays NOT NULL.
 * Email is unique per tenant, not globally. `principal_id` is the person.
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

describe.skipIf(!DatabaseSync)("provisionExternalWorkspace", () => {
  it("creates tenant, owner membership, spine config and a primary workspace (live test D1 shape)", async () => {
    const { raw, db } = sqliteDb();
    const created = await provisionExternalWorkspace(db, {
      userId: "user-ada",
      email: "ada@example.com",
    });
    expect(created).toEqual({
      tenantId: "tenant-user-ada",
      workspaceId: externalPrimaryWorkspaceId("tenant-user-ada"),
      created: true,
      role: "owner",
    });
    expect(created.tenantId).not.toBe(CUSTOMER_ZERO_TENANT_ID);
    expect(
      raw.prepare("SELECT tenant_id, role, name, principal_id FROM tenant_users WHERE principal_id = ?").get("user-ada")
    ).toEqual({
      tenant_id: "tenant-user-ada",
      role: "owner",
      name: "ada",
      principal_id: "user-ada",
    });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM workspaces WHERE tenant_id = ?").get("tenant-user-ada")).toEqual({ n: 1 });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM tenant_spine_config WHERE tenant_id = ?").get("tenant-user-ada")).toEqual({ n: 1 });
    expect(raw.prepare("SELECT tenant_id FROM tenants WHERE id = ?").get("tenant-user-ada")).toEqual({
      tenant_id: "tenant-user-ada",
    });

    const again = await provisionExternalWorkspace(db, {
      userId: "user-ada",
      email: "ada@example.com",
    });
    expect(again).toEqual({
      tenantId: "tenant-user-ada",
      workspaceId: "ws-tenant-user-ada",
      created: false,
      role: "owner",
    });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM workspaces").get()).toEqual({ n: 1 });
  });

  it("backfills a workspace for a tenant provisioned before the workspaces write existed", async () => {
    const { raw, db } = sqliteDb();
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at)
      VALUES ('user-old', 'tenant-user-old', 'user-old', 'old@example.com', 'old', 'owner', 'active', 'x', 'x')`);
    const result = await provisionExternalWorkspace(db, { userId: "user-old", email: "old@example.com" });
    expect(result).toMatchObject({ tenantId: "tenant-user-old", workspaceId: "ws-tenant-user-old", created: false });
  });

  it("allows the same email on a different tenant", async () => {
    const { raw, db } = sqliteDb();
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at)
      VALUES ('someone-else', 'tenant-other', 'someone-else', 'taken@example.com', 'x', 'owner', 'active', 'x', 'x')`);
    const created = await provisionExternalWorkspace(db, { userId: "user-new", email: "taken@example.com" });
    expect(created.tenantId).toBe(externalWorkspaceTenantId("user-new"));
    expect(raw.prepare("SELECT COUNT(*) AS n FROM tenant_users WHERE email = ?").get("taken@example.com")).toEqual({
      n: 2,
    });
  });

  it("fails loudly when that email is already a member of the tenant being created", async () => {
    const { raw, db } = sqliteDb();
    const tenantId = externalWorkspaceTenantId("user-new");
    raw.exec(`INSERT INTO tenants (id, name, slug, created_at, updated_at) VALUES ('${tenantId}', 'x', '${tenantId}', 'x', 'x')`);
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at)
      VALUES ('someone-else', '${tenantId}', 'someone-else', 'taken@example.com', 'x', 'owner', 'active', 'x', 'x')`);
    await expect(
      provisionExternalWorkspace(db, { userId: "user-new", email: "taken@example.com" })
    ).rejects.toThrow("onboarding_membership_not_created");
  });

  it("refuses to mint a tenant when the principal already belongs to several", async () => {
    const { raw, db } = sqliteDb();
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at) VALUES
      ('mem-a', 'tenant-a', 'user-p', 'p@example.com', 'p', 'owner', 'active', 'x', 'x'),
      ('mem-b', 'tenant-b', 'user-p', 'p@example.com', 'p', 'member', 'active', 'x', 'x')`);
    await expect(provisionExternalWorkspace(db, { userId: "user-p", email: "p@example.com" })).rejects.toThrow(
      "onboarding_membership_ambiguous"
    );
  });

  it("returns no grant for a missing principal or a revoked membership", async () => {
    const { raw, db } = sqliteDb();
    expect(await listPrincipalMemberships(db, "user-missing")).toEqual([]);
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at) VALUES
      ('mem-revoked', 'tenant-a', 'user-p', 'p@example.com', 'p', 'owner', 'revoked', 'x', 'x'),
      ('mem-live', 'tenant-b', 'user-p', 'p@example.com', 'p', 'member', 'active', 'x', 'x')`);
    expect(await listPrincipalMemberships(db, "user-p")).toEqual([{ tenantId: "tenant-b", role: "member" }]);
  });

  it("resolves the primary workspace for any tenant, including Customer Zero", async () => {
    const { raw, db } = sqliteDb();
    raw.exec(`INSERT INTO workspaces (id, tenant_id, name, created_at, updated_at)
      VALUES ('ws-should-be-read', '${CUSTOMER_ZERO_TENANT_ID}', 'x', 'x', 'x')`);
    expect(await findTenantPrimaryWorkspaceId(db, CUSTOMER_ZERO_TENANT_ID)).toBe("ws-should-be-read");
  });
});
