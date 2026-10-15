const DatabaseSync = process.getBuiltinModule("node:sqlite")?.DatabaseSync as typeof import("node:sqlite").DatabaseSync;
import { describe, expect, it } from "vitest";
import app from "./index";

/** Rebuilt membership schema (024 target) plus the tenants plan table. */
const DDL = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT, slug TEXT, plan TEXT DEFAULT 'free',
  status TEXT DEFAULT 'active', settings TEXT DEFAULT '{}', created_at TEXT, updated_at TEXT);
CREATE TABLE tenant_users (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  principal_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active',
  metadata TEXT NOT NULL DEFAULT '{}',
  last_seen_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(tenant_id, principal_id),
  UNIQUE(tenant_id, email)
);
`;

function sqliteDb(plan = "free") {
  const raw = new DatabaseSync(":memory:");
  raw.exec(DDL);
  raw
    .prepare(
      `INSERT INTO tenants (id, name, slug, plan, status, settings, created_at, updated_at)
       VALUES ('tenant-a', 'A', 'a', ?, 'active', '{}', 'x', 'x')`
    )
    .run(plan);
  const db = {
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          return {
            async first<T>() {
              return (raw.prepare(sql).get(...(args as never[])) as T | undefined) ?? null;
            },
            async all<T>() {
              return { results: raw.prepare(sql).all(...(args as never[])) as T[] };
            },
            async run() {
              raw.prepare(sql).run(...(args as never[]));
              return { meta: { changes: 0 } };
            },
          };
        },
      };
    },
  };
  return { raw, db };
}

function inviteRequest(body: Record<string, unknown>) {
  return new Request("https://tenants.test/v1/tenants/tenant-a/invitations", {
    method: "POST",
    headers: { "x-tenant-id": "tenant-a", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe.skipIf(!DatabaseSync)("POST /v1/tenants/:tenantId/invitations — name NOT NULL survival", () => {
  it("invites without a name by deriving the display name from the email", async () => {
    const { raw, db } = sqliteDb();
    const res = await app.request(
      inviteRequest({ email: "newperson@example.com", role: "member" }),
      { headers: { "x-tenant-id": "tenant-a" } },
      { DB: db } as never
    );
    expect(res.status).toBe(201);
    const row = raw.prepare("SELECT name, status FROM tenant_users WHERE email = 'newperson@example.com'").get() as {
      name: string;
      status: string;
    };
    expect(row.status).toBe("invited");
    expect(row.name).toBe("newperson");
  });

  it("uses the provided display name when present", async () => {
    const { raw, db } = sqliteDb();
    const res = await app.request(
      inviteRequest({ email: "named@example.com", name: "Ada Lovelace" }),
      { headers: { "x-tenant-id": "tenant-a" } },
      { DB: db } as never
    );
    expect(res.status).toBe(201);
    const row = raw.prepare("SELECT name FROM tenant_users WHERE email = 'named@example.com'").get() as {
      name: string;
    };
    expect(row.name).toBe("Ada Lovelace");
  });

  it("rejects a duplicate invite for the same tenant", async () => {
    const { db } = sqliteDb("enterprise");
    const first = await app.request(
      inviteRequest({ email: "dup@example.com" }),
      { headers: { "x-tenant-id": "tenant-a" } },
      { DB: db } as never
    );
    expect(first.status).toBe(201);
    const second = await app.request(
      inviteRequest({ email: "dup@example.com" }),
      { headers: { "x-tenant-id": "tenant-a" } },
      { DB: db } as never
    );
    expect(second.status).toBe(409);
  });

  it("rejects an invitation body without email", async () => {
    const { db } = sqliteDb();
    const res = await app.request(
      inviteRequest({ name: "No Email" }),
      { headers: { "x-tenant-id": "tenant-a" } },
      { DB: db } as never
    );
    expect(res.status).toBe(400);
  });
});