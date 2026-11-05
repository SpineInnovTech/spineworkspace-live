const DatabaseSync = process.getBuiltinModule("node:sqlite")?.DatabaseSync as typeof import("node:sqlite").DatabaseSync;
import { describe, expect, it } from "vitest";
import app from "./index";
import { assertionFor, TEST_ASSERTION_SECRET } from "./test-harness";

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

const TENANT = "tenant-a";
const INVITER = "user-owner";

// The fixture seeds an owner, so the plan must have room for at least one more
// member — the free plan's single seat is already taken.
function sqliteDb(plan = "team") {
  const raw = new DatabaseSync(":memory:");
  raw.exec(DDL);
  raw
    .prepare(
      `INSERT INTO tenants (id, name, slug, plan, status, settings, created_at, updated_at)
       VALUES ('tenant-a', 'A', 'a', ?, 'active', '{}', 'x', 'x')`
    )
    .run(plan);
  // The inviter is an active owner of the tenant. Inviting requires a verified
  // membership with an admin role, so the fixture carries one.
  raw
    .prepare(
      `INSERT INTO tenant_users
         (id, tenant_id, principal_id, email, name, role, status, metadata, created_at, updated_at)
       VALUES ('mem-owner', 'tenant-a', ?, 'owner@example.com', 'Owner', 'owner', 'active', '{}', 'x', 'x')`
    )
    .run(INVITER);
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

async function inviteRequest(body: Record<string, unknown>) {
  const assertion = await assertionFor(TENANT, INVITER);
  return new Request(`https://tenants.test/v1/tenants/${TENANT}/invitations`, {
    method: "POST",
    headers: {
      "x-tenant-id": TENANT,
      "x-iw-gateway-assertion": assertion,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

function env(db: unknown) {
  return { DB: db, ENVIRONMENT: "test", CONTEXT_GATEWAY_ASSERTION_SECRET: TEST_ASSERTION_SECRET } as never;
}

describe.skipIf(!DatabaseSync)("POST /v1/tenants/:tenantId/invitations — name NOT NULL survival", () => {
  it("invites without a name by deriving the display name from the email", async () => {
    const { raw, db } = sqliteDb();
    const res = await app.request(await inviteRequest({ email: "newperson@example.com", role: "member" }), {}, env(db));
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
      await inviteRequest({ email: "named@example.com", name: "Ada Lovelace" }),
      {},
      env(db)
    );
    expect(res.status).toBe(201);
    const row = raw.prepare("SELECT name FROM tenant_users WHERE email = 'named@example.com'").get() as {
      name: string;
    };
    expect(row.name).toBe("Ada Lovelace");
  });

  it("rejects a duplicate invite for the same tenant", async () => {
    const { db } = sqliteDb("enterprise");
    const first = await app.request(await inviteRequest({ email: "dup@example.com" }), {}, env(db));
    expect(first.status).toBe(201);
    const second = await app.request(await inviteRequest({ email: "dup@example.com" }), {}, env(db));
    expect(second.status).toBe(409);
  });

  it("rejects an invitation body without email", async () => {
    const { db } = sqliteDb();
    const res = await app.request(await inviteRequest({ name: "No Email" }), {}, env(db));
    expect(res.status).toBe(400);
  });

  it("denies an invitation from a member who is not an owner or admin", async () => {
    const { raw, db } = sqliteDb();
    raw
      .prepare(
        `INSERT INTO tenant_users
           (id, tenant_id, principal_id, email, name, role, status, metadata, created_at, updated_at)
         VALUES ('mem-member', 'tenant-a', 'user-member', 'member@example.com', 'Member', 'member', 'active', '{}', 'x', 'x')`
      )
      .run();
    const assertion = await assertionFor(TENANT, "user-member");
    const res = await app.request(
      new Request(`https://tenants.test/v1/tenants/${TENANT}/invitations`, {
        method: "POST",
        headers: {
          "x-tenant-id": TENANT,
          "x-iw-gateway-assertion": assertion,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: "sneaky@example.com" }),
      }),
      {},
      env(db)
    );
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error: string }).error).toBe("insufficient_role");
  });
});
