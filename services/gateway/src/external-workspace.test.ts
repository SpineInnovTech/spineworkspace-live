import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import {
  CUSTOMER_ZERO_TENANT_ID,
  externalPrimaryWorkspaceId,
  findTenantPrimaryWorkspaceId,
  provisionExternalWorkspace,
  type WorkspaceDb,
} from "./external-workspace";

/**
 * Shapes copied from the live test D1 (`a57dcbee-…`, PRAGMA table_info on
 * 2026-10-06). `tenant_users.name` is NOT NULL and `email` is globally UNIQUE:
 * an in-memory mock hid that `INSERT OR IGNORE` silently dropped the owner row.
 */
const LIVE_TEST_D1_DDL = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', status TEXT NOT NULL DEFAULT 'active',
  settings TEXT NOT NULL DEFAULT '{}', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, tenant_id TEXT);
CREATE TABLE tenant_users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, last_seen_at TEXT);
CREATE TABLE workspaces (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'production', settings TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE tenant_spine_config (tenant_id TEXT PRIMARY KEY, domains TEXT, industry TEXT,
  department TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')), schema_version TEXT DEFAULT 'v1',
  connected_connectors TEXT DEFAULT '[]', subscription_tier TEXT DEFAULT 'free');
`;

function sqliteDb(): { raw: DatabaseSync; db: WorkspaceDb } {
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

describe("provisionExternalWorkspace", () => {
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
    expect(raw.prepare("SELECT tenant_id, role, name FROM tenant_users WHERE id = ?").get("user-ada")).toEqual({
      tenant_id: "tenant-user-ada",
      role: "owner",
      name: "ada",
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
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, email, name, role, status, created_at, updated_at)
      VALUES ('user-old', 'tenant-user-old', 'old@example.com', 'old', 'owner', 'active', 'x', 'x')`);
    const result = await provisionExternalWorkspace(db, { userId: "user-old", email: "old@example.com" });
    expect(result).toMatchObject({ tenantId: "tenant-user-old", workspaceId: "ws-tenant-user-old", created: false });
  });

  it("fails loudly instead of returning an orphan tenant when the membership cannot be written", async () => {
    const { raw, db } = sqliteDb();
    raw.exec(`INSERT INTO tenant_users (id, tenant_id, email, name, role, status, created_at, updated_at)
      VALUES ('someone-else', 'tenant-other', 'taken@example.com', 'x', 'owner', 'active', 'x', 'x')`);
    await expect(
      provisionExternalWorkspace(db, { userId: "user-new", email: "taken@example.com" })
    ).rejects.toThrow("onboarding_membership_not_created");
    expect(raw.prepare("SELECT COUNT(*) AS n FROM workspaces").get()).toEqual({ n: 0 });
  });

  it("resolves the primary workspace for any tenant, including Customer Zero", async () => {
    const { raw, db } = sqliteDb();
    raw.exec(`INSERT INTO workspaces (id, tenant_id, name, created_at, updated_at)
      VALUES ('ws-should-be-read', '${CUSTOMER_ZERO_TENANT_ID}', 'x', 'x', 'x')`);
    expect(await findTenantPrimaryWorkspaceId(db, CUSTOMER_ZERO_TENANT_ID)).toBe("ws-should-be-read");
  });
});
