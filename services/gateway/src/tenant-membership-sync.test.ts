import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { ensureVerifiedTenantMembership, type MembershipSyncDb } from "./tenant-membership-sync";

const DDL = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', status TEXT NOT NULL DEFAULT 'active',
  settings TEXT NOT NULL DEFAULT '{}', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE tenant_users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
`;

function sqliteDb(): { raw: DatabaseSync; db: MembershipSyncDb } {
  const raw = new DatabaseSync(":memory:");
  raw.exec(DDL);
  const db: MembershipSyncDb = {
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          const params = args as Array<string | number | null>;
          return {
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

describe("ensureVerifiedTenantMembership", () => {
  it("projects any verified tenant, including Customer Zero, without CZ-named settings", async () => {
    const { raw, db } = sqliteDb();
    await ensureVerifiedTenantMembership(
      { DB: db },
      {
        tenantId: "iw-customer-zero",
        principalId: "user-1",
        email: "ada@example.com",
        roles: ["owner"],
      }
    );
    const tenant = raw.prepare("SELECT id, plan, settings FROM tenants WHERE id = ?").get("iw-customer-zero") as {
      id: string;
      plan: string;
      settings: string;
    };
    expect(tenant).toMatchObject({ id: "iw-customer-zero", plan: "free", settings: "{}" });
    const member = raw.prepare("SELECT tenant_id, role, email FROM tenant_users WHERE id = ?").get("user-1") as {
      tenant_id: string;
      role: string;
      email: string;
    };
    expect(member).toEqual({ tenant_id: "iw-customer-zero", role: "owner", email: "ada@example.com" });
  });

  it("does not invent a tenant when identity did not verify one", async () => {
    const { raw, db } = sqliteDb();
    await ensureVerifiedTenantMembership({ DB: db }, { tenantId: "", principalId: "user-1" });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM tenants").get()).toEqual({ n: 0 });
  });

  it("uses the same path for a non-dogfood tenant", async () => {
    const { raw, db } = sqliteDb();
    await ensureVerifiedTenantMembership(
      { DB: db },
      { tenantId: "tenant-acme", principalId: "user-2", email: "ops@acme.test", roles: ["member"] }
    );
    expect(raw.prepare("SELECT id FROM tenants").get()).toEqual({ id: "tenant-acme" });
    expect(raw.prepare("SELECT role FROM tenant_users WHERE id = ?").get("user-2")).toEqual({ role: "member" });
  });
});
