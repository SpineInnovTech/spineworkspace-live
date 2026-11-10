import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routeIntegrationRequest } from "./integrations";

type Env = Parameters<typeof routeIntegrationRequest>[1];
const actor = {
  userId: "user-fixture",
  tenantId: "tenant-fixture",
  role: "admin",
  permissions: ["connector:create", "connector:read"],
};
const endpoint = "https://gateway.fixture/api/v1/integrations/mcp/servers";
function request(body?: unknown) {
  return new Request(
    endpoint,
    body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }
  );
}
function database(existing: { id: string; status: string } | null = null) {
  const values: unknown[][] = [];
  const db = {
    prepare: vi.fn(() => {
      const statement = {
        run: vi.fn(async () => ({ success: true })),
        first: vi.fn(async () => existing),
        all: vi.fn(async () => ({ results: [] })),
        bind: (...params: unknown[]) => {
          values.push(params);
          return statement;
        },
      };
      return statement;
    }),
  };
  return { db: db as unknown as D1Database, values };
}

const databases: DatabaseSync[] = [];
afterEach(() => databases.splice(0).forEach((db) => db.close()));
function sqliteFixture(
  options: { concurrentInitialReads?: number; afterInitialRead?: (db: DatabaseSync) => void } = {}
) {
  const raw = new DatabaseSync(":memory:");
  databases.push(raw);
  raw.exec(`CREATE TABLE tenant_mcp_servers (
    id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL, server_url TEXT NOT NULL,
    status TEXT NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    UNIQUE(tenant_id, server_url));
    CREATE TABLE audit_logs (id TEXT, tenant_id TEXT, user_id TEXT, action TEXT, resource TEXT, detail TEXT, created_at TEXT);`);
  let reads = 0;
  let release: (() => void) | undefined;
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  const statement = (sql: string, params: SQLInputValue[] = []) => ({
    async first() {
      const result = raw.prepare(sql).get(...params) ?? null;
      if (sql.includes("SELECT id, name, server_url, status FROM tenant_mcp_servers")) {
        reads += 1;
        if (reads === 1) options.afterInitialRead?.(raw);
        if (options.concurrentInitialReads && reads <= options.concurrentInitialReads) {
          if (reads === options.concurrentInitialReads) release?.();
          await barrier;
        }
      }
      return result;
    },
    async all() {
      return { results: raw.prepare(sql).all(...params) };
    },
    async run() {
      const result = raw.prepare(sql).run(...params);
      return { success: true, meta: { changes: Number(result.changes) } };
    },
  });
  const db = {
    prepare: (sql: string) => ({
      ...statement(sql),
      bind: (...params: SQLInputValue[]) => statement(sql, params),
    }),
  } as unknown as D1Database;
  return { db, raw };
}

function seed(raw: DatabaseSync, status: string) {
  raw
    .prepare("INSERT INTO tenant_mcp_servers VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(
      "persisted-id",
      actor.tenantId,
      "Original tools",
      "https://tools.fixture/mcp",
      status,
      actor.userId,
      "2026-11-09T10:00:00Z",
      "2026-11-09T10:00:00Z"
    );
}

describe("tenant MCP registration", () => {
  it.each([
    { name: "Tools" },
    { name: "Tools", url: "https://tools.fixture", transport: "http" },
    { name: "Tools", url: "https://tools.fixture", transport: "sse" },
    { name: "Tools", url: "https://tools.fixture", transport: "stdio" },
    { name: 7, url: "https://tools.fixture" },
    { name: "Tools", url: 7 },
    { name: "Tools", url: "https://user:private@tools.fixture" },
    { name: "Tools", url: "https://tools.fixture?key=private" },
    { name: "Tools", url: "https://tools.fixture", tenantId: "foreign" },
  ])("rejects malformed input without touching storage", async (body) => {
    const { db } = database();
    expect((await routeIntegrationRequest(request(body), { DB: db } as Env, actor)).status).toBe(
      400
    );
    expect(db.prepare).not.toHaveBeenCalled();
  });
  it("does not report missing storage as an empty registry", async () => {
    expect((await routeIntegrationRequest(request(), {} as Env, actor)).status).toBe(503);
  });
  it("retains the persisted ID when re-registering a revoked endpoint", async () => {
    const { db, raw } = sqliteFixture();
    seed(raw, "revoked");
    const response = await routeIntegrationRequest(
      request({ name: "Tools", url: "https://tools.fixture/mcp" }),
      { DB: db } as Env,
      actor
    );
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      id: "persisted-id",
      status: "pending_discovery",
    });
    expect(raw.prepare("SELECT id, status FROM tenant_mcp_servers").get()).toEqual({
      id: "persisted-id",
      status: "pending_discovery",
    });
  });
  it("returns the one persisted identity to concurrent first registrations and independent readback", async () => {
    const { db, raw } = sqliteFixture({ concurrentInitialReads: 2 });
    const responses = await Promise.all(
      ["First", "Second"].map((name) =>
        routeIntegrationRequest(
          request({ name, url: "https://tools.fixture/mcp" }),
          { DB: db } as Env,
          actor
        )
      )
    );
    const receipts = await Promise.all(
      responses.map((response) => response.json() as Promise<{ id: string }>)
    );
    expect(receipts[0].id).toBe(receipts[1].id);
    expect(raw.prepare("SELECT COUNT(*) AS count FROM tenant_mcp_servers").get()).toEqual({
      count: 1,
    });
    const readback = await routeIntegrationRequest(request(), { DB: db } as Env, actor);
    expect(await readback.json()).toMatchObject({
      servers: [{ id: receipts[0].id, status: "pending_discovery" }],
    });
  });
  it("does not overwrite an active row that appears after the initial read", async () => {
    const { db } = sqliteFixture({ afterInitialRead: (raw) => seed(raw, "active") });
    const response = await routeIntegrationRequest(
      request({ name: "New name", url: "https://tools.fixture/mcp" }),
      { DB: db } as Env,
      actor
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      id: "persisted-id",
      name: "Original tools",
      status: "active",
      reuse: true,
    });
    const readback = await routeIntegrationRequest(request(), { DB: db } as Env, actor);
    expect(await readback.json()).toMatchObject({
      servers: [{ id: "persisted-id", name: "Original tools", status: "active" }],
    });
  });
  it("rejects member writes while allowing tenant-scoped reads", async () => {
    const { db, values } = database();
    const member = { ...actor, role: "member", permissions: ["connector:read"] };
    expect(
      (
        await routeIntegrationRequest(
          request({ name: "Tools", url: "https://tools.fixture" }),
          { DB: db } as Env,
          member
        )
      ).status
    ).toBe(403);
    expect(db.prepare).not.toHaveBeenCalled();
    expect((await routeIntegrationRequest(request(), { DB: db } as Env, member)).status).toBe(200);
    expect(values).toContainEqual(["tenant-fixture"]);
  });
});
