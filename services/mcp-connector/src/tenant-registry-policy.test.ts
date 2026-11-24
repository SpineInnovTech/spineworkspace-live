import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import {
  createContinuityBridgeServer,
  type ContinuityBridgeActor,
} from "./continuity-bridge";
import { createMcpServer, type McpActor } from "./mcp-server";
import {
  enforceTenantRegistryToolAccess,
  filterToolsByTenantRegistryPolicy,
} from "./lib/tenant-registry-policy";

const openDbs: DatabaseSync[] = [];
afterEach(() => openDbs.splice(0).forEach((db) => db.close()));

const migration045Sql = fs.readFileSync(
  path.resolve(__dirname, "../../../sql-migrations/d1/045_mcp_tenant_pool_and_audit.sql"),
  "utf8"
);

function makeLog() {
  return {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  } as any;
}

function createPolicyDb() {
  const sql = new DatabaseSync(":memory:");
  openDbs.push(sql);
  sql.exec(migration045Sql);
  sql.exec(`
    CREATE TABLE IF NOT EXISTS oauth_clients (
      client_id TEXT PRIMARY KEY NOT NULL,
      tenant_id TEXT,
      is_active INTEGER NOT NULL DEFAULT 1
    );
  `);

  const db = {
    prepare(query: string) {
      let values: unknown[] = [];
      return {
        bind(...args: unknown[]) {
          values = args;
          return this;
        },
        async first<T = Record<string, unknown>>() {
          return (sql.prepare(query).get(...(values as never[])) as T) || null;
        },
        async all<T = Record<string, unknown>>() {
          return {
            results: (sql.prepare(query).all(...(values as never[])) as T[]) ?? [],
          };
        },
        async run() {
          sql.prepare(query).run(...(values as never[]));
          return { success: true };
        },
      };
    },
  } as unknown as D1Database;

  return { sql, db };
}

function makeContinuityActor(
  overrides: Partial<ContinuityBridgeActor> = {}
): ContinuityBridgeActor {
  return {
    tenant_id: "tenant-alpha",
    user_id: "user-1",
    workspace_id: "ws-1",
    client_id: "chatgpt",
    roles: ["member"],
    scope: "continuity:read continuity:write mcp:tools",
    ...overrides,
  };
}

function makeMcpActor(overrides: Partial<McpActor> = {}): McpActor {
  return {
    tenant_id: "tenant-alpha",
    user_id: "user-1",
    workspace_id: "ws-1",
    client_id: "chatgpt",
    roles: ["Admin"],
    scope: "mcp:tools tenant:read",
    ...overrides,
  };
}

describe("Tenant MCP Registry Policy enforcement (mcp-connector)", () => {
  it("blocks tool discovery and calls across both servers when tenant pool is suspended", async () => {
    const { sql, db } = createPolicyDb();
    sql
      .prepare(
        `INSERT INTO tenant_mcp_pools (tenant_id, state, rate_limit_rpm, daily_quota, updated_by, updated_at, reason)
         VALUES (?, 'suspended', 120, 10000, 'op-1', ?, 'Security hold')`
      )
      .run("tenant-alpha", new Date().toISOString());

    const continuityServer = createContinuityBridgeServer(
      makeContinuityActor(),
      { DB: db } as any,
      makeLog()
    );
    const [c1, s1] = InMemoryTransport.createLinkedPair();
    const client1 = new Client({ name: "test", version: "1.0" });
    await Promise.all([client1.connect(c1), continuityServer.connect(s1)]);
    const listed1 = await client1.listTools();
    expect(listed1.tools).toEqual([]);
    const call1 = (await client1.callTool({
      name: "get_my_continuity",
      arguments: {},
    })) as any;
    expect(call1.isError).toBe(true);
    expect(JSON.parse(call1.content[0].text)).toMatchObject({
      code: "tenant_pool_suspended",
      message: "Security hold",
    });
    await client1.close();

    const stdServer = createMcpServer(makeMcpActor(), { DB: db } as any, makeLog());
    const [c2, s2] = InMemoryTransport.createLinkedPair();
    const client2 = new Client({ name: "test", version: "1.0" });
    await Promise.all([client2.connect(c2), stdServer.connect(s2)]);
    const listed2 = await client2.listTools();
    expect(listed2.tools).toEqual([]);
    const call2 = (await client2.callTool({
      name: "proposal.list",
      arguments: {
        tenant_id: "tenant-alpha",
        purpose: "list proposals",
        correlation_id: "corr-123",
      },
    })) as any;
    expect(call2.isError).toBe(true);
    expect(JSON.parse(call2.content[0].text)).toMatchObject({
      code: "tenant_pool_suspended",
    });
    await client2.close();
  });

  it("enforces workspace activations and role/host tool policies", async () => {
    const { sql, db } = createPolicyDb();
    const now = new Date().toISOString();

    sql
      .prepare(
        `INSERT INTO tenant_mcp_pool_activations
           (id, tenant_id, workspace_id, service_id, capability, state, allowed_roles_json, updated_by, updated_at)
         VALUES ('act-1', 'tenant-alpha', 'ws-1', 'spine-network-mcp', 'store_in_spine', 'revoked', '["owner","admin"]', 'op-1', ?)`
      )
      .run(now);

    sql
      .prepare(
        `INSERT INTO tenant_mcp_tool_policies
           (id, tenant_id, instance_id, tool, risk, approval, roles_json, hosts_json, state, updated_by, updated_at)
         VALUES
           ('pol-1', 'tenant-alpha', 'spine-network-mcp', 'ask_twin', 'read', 'none', '["admin"]', '["claude"]', 'active', 'op-1', ?),
           ('pol-2', 'tenant-alpha', 'spine-network-mcp', 'get_history', 'read', 'none', '["member"]', NULL, 'blocked', 'op-1', ?)`
      )
      .run(now, now);

    const memberChatgpt = makeContinuityActor({ roles: ["member"], client_id: "chatgpt" });
    expect(
      await enforceTenantRegistryToolAccess(db, memberChatgpt, "store_in_spine", {})
    ).toMatchObject({ allowed: false, code: "workspace_activation_inactive" });
    expect(
      await enforceTenantRegistryToolAccess(db, memberChatgpt, "ask_twin", {})
    ).toMatchObject({ allowed: false, code: "tool_role_denied" });
    expect(
      await enforceTenantRegistryToolAccess(db, memberChatgpt, "get_history", {})
    ).toMatchObject({ allowed: false, code: "tool_policy_blocked" });

    const adminChatgpt = makeContinuityActor({ roles: ["admin"], client_id: "chatgpt" });
    expect(
      await enforceTenantRegistryToolAccess(db, adminChatgpt, "ask_twin", {})
    ).toMatchObject({ allowed: false, code: "tool_host_denied" });

    const adminClaude = makeContinuityActor({ roles: ["admin"], client_id: "claude" });
    expect(
      await enforceTenantRegistryToolAccess(db, adminClaude, "ask_twin", {})
    ).toEqual({ allowed: true });

    const filtered = await filterToolsByTenantRegistryPolicy(db, adminClaude, [
      { name: "ask_twin" },
      { name: "get_history" },
      { name: "store_in_spine" },
    ]);
    expect(filtered.map((t) => t.name)).toEqual(["ask_twin"]);
  });

  it("keeps approval_required tools visible in discovery while requiring approval reference on execution", async () => {
    const { sql, db } = createPolicyDb();
    sql
      .prepare(
        `INSERT INTO tenant_mcp_tool_policies
           (id, tenant_id, instance_id, tool, risk, approval, roles_json, hosts_json, state, updated_by, updated_at)
         VALUES ('pol-app', 'tenant-alpha', '*', 'assign_twin', 'write', 'required', '["member","admin"]', NULL, 'active', 'op-1', ?)`
      )
      .run(new Date().toISOString());

    const actor = makeContinuityActor();
    const visible = await filterToolsByTenantRegistryPolicy(db, actor, [{ name: "assign_twin" }]);
    expect(visible.map((t) => t.name)).toEqual(["assign_twin"]);

    expect(
      await enforceTenantRegistryToolAccess(db, actor, "assign_twin", { objective: "close ticket" })
    ).toMatchObject({ allowed: false, code: "approval_required" });

    expect(
      await enforceTenantRegistryToolAccess(db, actor, "assign_twin", {
        objective: "close ticket",
        approval_reference: "gov_apr_123",
      })
    ).toEqual({ allowed: true });
  });

  it("fails closed when OAuth client is deactivated or exceeds daily quota", async () => {
    const { sql, db } = createPolicyDb();
    const now = new Date().toISOString();

    sql
      .prepare(`INSERT INTO oauth_clients (client_id, tenant_id, is_active) VALUES ('dyn_dead', 'tenant-alpha', 0)`)
      .run();

    expect(
      await enforceTenantRegistryToolAccess(
        db,
        makeContinuityActor({ client_id: "dyn_dead" }),
        "get_my_continuity",
        {}
      )
    ).toMatchObject({ allowed: false, code: "oauth_client_inactive" });

    sql
      .prepare(
        `INSERT INTO tenant_mcp_pools (tenant_id, state, rate_limit_rpm, daily_quota, updated_by, updated_at)
         VALUES ('tenant-quota', 'active', 120, 1, 'op-1', ?)`
      )
      .run(now);
    sql
      .prepare(
        `INSERT INTO mcp_invocation_audit
           (id, correlation_id, tenant_id, workspace_id, principal_id, actor_role, host_id, surface, capability, decision, outcome, created_at)
         VALUES ('aud-1', 'c-1', 'tenant-quota', 'ws-1', 'u-1', 'member', 'chatgpt', 'continuity', 'get_my_continuity', 'allowed', 'executed', ?)`
      )
      .run(now);

    expect(
      await enforceTenantRegistryToolAccess(
        db,
        makeContinuityActor({ tenant_id: "tenant-quota" }),
        "get_my_continuity",
        {}
      )
    ).toMatchObject({ allowed: false, code: "daily_quota_exceeded" });
  });
});
