const DatabaseSync = process.getBuiltinModule("node:sqlite")?.DatabaseSync as
  | (typeof import("node:sqlite"))["DatabaseSync"]
  | undefined;
import { describe, expect, it } from "vitest";
import { ensureVerifiedTenantMembership, type MembershipSyncDb } from "./tenant-membership-sync";

const DDL = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', status TEXT NOT NULL DEFAULT 'active',
  settings TEXT NOT NULL DEFAULT '{}', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE tenant_users (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  principal_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active',
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(tenant_id, principal_id),
  UNIQUE(tenant_id, email)
);
`;

function sqliteDb(failWrites = false): { raw: DatabaseSync; db: MembershipSyncDb } {
  const raw = new DatabaseSync(":memory:");
  raw.exec(DDL);
  const db: MembershipSyncDb = {
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          const params = args as Array<string | number | null>;
          return {
            async first<T>() {
              return (raw.prepare(sql).get(...params) as T | undefined) ?? null;
            },
            async run() {
              if (failWrites && /^\s*(INSERT|UPDATE)/i.test(sql)) {
                throw new Error("d1_write_rejected");
              }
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

describe.skipIf(!DatabaseSync)("ensureVerifiedTenantMembership", () => {
  it("projects any verified tenant, including Customer Zero, without CZ-named settings", async () => {
    const { raw, db } = sqliteDb();
    const result = await ensureVerifiedTenantMembership(
      { DB: db },
      {
        tenantId: "iw-customer-zero",
        principalId: "user-1",
        email: "ada@example.com",
        roles: ["owner"],
      }
    );
    expect(result.ok).toBe(true);
    const tenant = raw.prepare("SELECT id, plan, settings FROM tenants WHERE id = ?").get("iw-customer-zero") as {
      id: string;
      plan: string;
      settings: string;
    };
    expect(tenant).toMatchObject({ id: "iw-customer-zero", plan: "free", settings: "{}" });
    const member = raw
      .prepare("SELECT tenant_id, role, email, principal_id FROM tenant_users WHERE principal_id = ?")
      .get("user-1") as {
      tenant_id: string;
      role: string;
      email: string;
      principal_id: string;
    };
    expect(member).toEqual({
      tenant_id: "iw-customer-zero",
      role: "owner",
      email: "ada@example.com",
      principal_id: "user-1",
    });
  });

  it("does not invent a tenant when identity did not verify one", async () => {
    const { raw, db } = sqliteDb();
    const result = await ensureVerifiedTenantMembership({ DB: db }, { tenantId: "", principalId: "user-1" });
    expect(result).toEqual({ ok: true, skipped: true });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM tenants").get()).toEqual({ n: 0 });
  });

  it("keeps independent roles for one principal across tenants", async () => {
    const { raw, db } = sqliteDb();
    const owner = await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-a", principalId: "user-p", email: "p@example.com", roles: ["owner"] }
    );
    const member = await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-b", principalId: "user-p", email: "p@example.com", roles: ["member"] }
    );
    const viewer = await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-c", principalId: "user-p", email: "p@example.com", roles: [] }
    );
    expect(owner.ok && member.ok && viewer.ok).toBe(true);
    const rows = raw
      .prepare("SELECT tenant_id, role FROM tenant_users WHERE principal_id = ? ORDER BY tenant_id")
      .all("user-p") as Array<{ tenant_id: string; role: string }>;
    expect(rows).toEqual([
      { tenant_id: "tenant-a", role: "owner" },
      { tenant_id: "tenant-b", role: "member" },
      { tenant_id: "tenant-c", role: "member" },
    ]);
  });

  it("switches the active role without collapsing the other memberships", async () => {
    const { raw, db } = sqliteDb();
    await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-a", principalId: "user-p", email: "p@example.com", roles: ["owner"] }
    );
    await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-b", principalId: "user-p", email: "p@example.com", roles: ["member"] }
    );
    const switched = await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-b", principalId: "user-p", email: "p@example.com", roles: ["admin"] }
    );
    expect(switched.ok).toBe(true);
    expect(raw.prepare("SELECT role FROM tenant_users WHERE tenant_id = 'tenant-a'").get()).toEqual({ role: "owner" });
    expect(raw.prepare("SELECT role FROM tenant_users WHERE tenant_id = 'tenant-b'").get()).toEqual({ role: "admin" });
  });

  it("treats removal as a deleted row and revocation as inactive", async () => {
    const { raw, db } = sqliteDb();
    await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-a", principalId: "user-p", email: "p@example.com", roles: ["owner"] }
    );
    raw.prepare("DELETE FROM tenant_users WHERE tenant_id = ? AND principal_id = ?").run("tenant-a", "user-p");
    expect(raw.prepare("SELECT COUNT(*) AS n FROM tenant_users WHERE principal_id = ?").get("user-p")).toEqual({ n: 0 });

    await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-b", principalId: "user-p", email: "p@example.com", roles: ["member"] }
    );
    raw.prepare("UPDATE tenant_users SET status = 'revoked' WHERE tenant_id = ?").run("tenant-b");
    const active = raw
      .prepare("SELECT COUNT(*) AS n FROM tenant_users WHERE principal_id = ? AND status = 'active'")
      .get("user-p") as { n: number };
    expect(active.n).toBe(0);
  });

  it("returns a failure when the membership write does not land", async () => {
    const { raw, db } = sqliteDb(true);
    const result = await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-acme", principalId: "user-2", email: "ops@acme.test", roles: ["member"] }
    );
    expect(result).toMatchObject({ ok: false, code: "MEMBERSHIP_SYNC_FAILED" });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM tenant_users").get()).toEqual({ n: 0 });
  });

  it("returns a failure when the store is missing", async () => {
    const result = await ensureVerifiedTenantMembership(
      {},
      { tenantId: "tenant-acme", principalId: "user-2", email: "ops@acme.test" }
    );
    expect(result).toEqual({
      ok: false,
      code: "MEMBERSHIP_SYNC_FAILED",
      message: "membership_store_unavailable",
    });
  });
});
