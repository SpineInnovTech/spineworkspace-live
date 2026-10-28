import { DatabaseSync } from "node:sqlite";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import worker from "./index";
import type { Env } from "./types";
const databases: DatabaseSync[] = [];
afterEach(() => {
  databases.splice(0).forEach((db) => db.close());
  vi.unstubAllGlobals();
});
function fixture() {
  const sql = new DatabaseSync(":memory:");
  databases.push(sql);
  // Use the edge connection table's actual constraints, then its authorization axis.
  for (const migration of [
    "017_tenant_connections_single_home.sql",
    "014_connection_binding_authorization_status.sql",
  ]) {
    sql.exec(
      readFileSync(new URL(`../../../sql-migrations/d1/${migration}`, import.meta.url), "utf8")
    );
  }
  sql.exec(`CREATE TABLE workspaces(id TEXT,tenant_id TEXT); INSERT INTO workspaces VALUES('workspace-a','tenant-a');
    CREATE TABLE tenant_spine_config(tenant_id TEXT,connector_configs TEXT,allowed_entity_types TEXT,connected_connectors TEXT,updated_at TEXT);
    INSERT INTO tenant_spine_config VALUES('tenant-a','{}','["account"]','[]','');
    CREATE TABLE connectors(id TEXT PRIMARY KEY,user_id TEXT,tenant_id TEXT,provider TEXT,status TEXT,sync_enabled INTEGER,created_at TEXT,updated_at TEXT,metadata TEXT);`);
  const db = {
    prepare(query: string) {
      let values: unknown[] = [];
      return {
        bind(...args: unknown[]) {
          if (args.includes(undefined)) throw new Error("D1 rejects undefined");
          values = args;
          return this;
        },
        async run() {
          sql.prepare(query).run(...(values as never[]));
          return { success: true };
        },
        async all() {
          return { results: sql.prepare(query).all(...(values as never[])) };
        },
        async first() {
          return sql.prepare(query).get(...(values as never[])) || null;
        },
      };
    },
  };
  const sync = vi.fn(),
    enqueue = vi.fn();
  const env = {
    EDGE_DB: db,
    NANGO_WEBHOOK_SECRET: "fixture-signing-key",
    CONNECTOR_SYNC: { fetch: sync },
    PIPELINE_QUEUE: { send: enqueue },
  } as unknown as Env;
  const request = (
    type = "auth",
    signature = true,
    tenantId = "tenant-a",
    provider = "hubspot"
  ) => {
    const body = JSON.stringify({
      type,
      operation: "creation",
      connectionId: tenantId,
      providerConfigKey: provider,
    });
    return new Request("https://loader/nango/webhook", {
      method: "POST",
      body,
      headers: {
        "x-nango-signature": signature
          ? createHmac("sha256", "fixture-signing-key").update(body).digest("hex")
          : "invalid",
      },
    });
  };
  return { sql, env, sync, enqueue, request };
}
it("registers a signed connection once with workspace authority, without a parallel unbound extraction", async () => {
  const f = fixture();
  expect((await worker.fetch(f.request(), f.env)).status).toBe(200);
  expect((await worker.fetch(f.request(), f.env)).status).toBe(200);
  expect(
    f.sql
      .prepare("SELECT id,workspace_id,authorization_status,owner_actor_id FROM tenant_connections")
      .all()
  ).toEqual([
    {
      id: "nango:hubspot:tenant-a",
      workspace_id: "workspace-a",
      authorization_status: "active",
      owner_actor_id: null,
    },
  ]);
  expect(f.sync).not.toHaveBeenCalled();
  expect(f.enqueue).not.toHaveBeenCalled();
});
it.each(["auth.revoked", "auth.deleted"])(
  "%s persists revocation, denies bound sync and tolerates replay without affecting other connections",
  async (eventType) => {
    const f = fixture();
    f.sql.exec(`INSERT INTO workspaces VALUES('workspace-b','tenant-b');
      INSERT INTO tenant_spine_config VALUES('tenant-b','{}','["account"]','[]','');`);
    for (const [tenantId, provider] of [
      ["tenant-a", "hubspot"],
      ["tenant-a", "salesforce"],
      ["tenant-b", "hubspot"],
    ]) {
      expect((await worker.fetch(f.request("auth", true, tenantId, provider), f.env)).status).toBe(
        200
      );
    }
    f.env.NANGO_SECRET_KEY = "fixture-broker";
    const broker = vi.fn(async () => new Response("temporary outage", { status: 503 }));
    vi.stubGlobal("fetch", broker);
    const syncRequest = () =>
      new Request("https://loader/api/v1/connector/sync/hubspot/account", {
        method: "POST",
        headers: { "x-tenant-id": "tenant-a", "content-type": "application/json" },
        body: JSON.stringify({
          connection_id: "nango:hubspot:tenant-a",
          workspace_id: "workspace-a",
          phase: "creamy",
        }),
      });
    // The active binding reaches the broker; a provider outage remains retryable.
    expect((await worker.fetch(syncRequest(), f.env)).status).toBe(503);
    expect(broker).toHaveBeenCalledTimes(1);

    for (let delivery = 0; delivery < 2; delivery++) {
      const response = await worker.fetch(f.request(eventType), f.env);
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ received: true });
      expect(
        f.sql
          .prepare("SELECT id,status,authorization_status FROM tenant_connections ORDER BY id")
          .all()
      ).toEqual([
        { id: "nango:hubspot:tenant-a", status: "revoked", authorization_status: "revoked" },
        { id: "nango:hubspot:tenant-b", status: "healthy", authorization_status: "active" },
        { id: "nango:salesforce:tenant-a", status: "healthy", authorization_status: "active" },
      ]);
      expect(
        f.sql
          .prepare("SELECT tenant_id,provider,status FROM connectors ORDER BY tenant_id,provider")
          .all()
      ).toEqual([
        { tenant_id: "tenant-a", provider: "hubspot", status: "disconnected" },
        { tenant_id: "tenant-a", provider: "salesforce", status: "connected" },
        { tenant_id: "tenant-b", provider: "hubspot", status: "connected" },
      ]);
      expect(
        f.sql
          .prepare(
            "SELECT tenant_id,connected_connectors FROM tenant_spine_config ORDER BY tenant_id"
          )
          .all()
      ).toEqual([
        { tenant_id: "tenant-a", connected_connectors: '["salesforce"]' },
        { tenant_id: "tenant-b", connected_connectors: '["hubspot"]' },
      ]);
      // Exercise admission after persistence, not a mocked authorization result.
      expect((await worker.fetch(syncRequest(), f.env)).status).toBe(403);
      expect(broker).toHaveBeenCalledTimes(1);
      expect(f.sync).not.toHaveBeenCalled();
      expect(f.enqueue).not.toHaveBeenCalled();
    }
  }
);
it("refuses unsigned registration or ambiguous workspace ownership", async () => {
  const f = fixture();
  expect((await worker.fetch(f.request("auth", false), f.env)).status).toBe(401);
  f.sql.exec("INSERT INTO workspaces VALUES('workspace-b','tenant-a')");
  expect((await worker.fetch(f.request(), f.env)).status).toBe(409);
  expect(f.sql.prepare("SELECT count(*) AS n FROM tenant_connections").get()).toMatchObject({
    n: 0,
  });
});
it("preserves retryable broker errors at the real bound-sync HTTP boundary", async () => {
  const f = fixture();
  await worker.fetch(f.request(), f.env);
  f.env.NANGO_SECRET_KEY = "fixture-broker";
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("temporary outage", { status: 503 }))
  );
  const request = () =>
    new Request("https://loader/api/v1/connector/sync/hubspot/account", {
      method: "POST",
      headers: { "x-tenant-id": "tenant-a", "content-type": "application/json" },
      body: JSON.stringify({
        connection_id: "nango:hubspot:tenant-a",
        workspace_id: "workspace-a",
        phase: "creamy",
      }),
    });
  expect((await worker.fetch(request(), f.env)).status).toBe(503);
  f.sql.exec("UPDATE tenant_connections SET authorization_status='revoked'");
  expect((await worker.fetch(request(), f.env)).status).toBe(403);
  expect(fetch).toHaveBeenCalledTimes(1);
});
