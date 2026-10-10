const DatabaseSync = process.getBuiltinModule("node:sqlite")?.DatabaseSync as
  | (typeof import("node:sqlite"))["DatabaseSync"]
  | undefined;
import { describe, expect, it, vi } from "vitest";
import { DEMO_HARNESS_ISSUER, signDemoHarnessSegment } from "./demo-harness-auth";
import gateway from "./index";

/**
 * Universal entry model through the real Gateway handler (store shape mirrors
 * TEST-lane D1). A fresh identity: entry ⇒ onboard → onboarding provisions a
 * Base Workbench → entry ⇒ resume/new_workspace → the Work projection is a
 * valid empty state (200), not forbidden_view → manual Work is created and
 * listed. Isolation denials stay 403 and a non-member learns nothing.
 */
const DDL = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL, plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active', settings TEXT NOT NULL DEFAULT '{}', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, tenant_id TEXT);
CREATE TABLE tenant_users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, principal_id TEXT NOT NULL,
  email TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', status TEXT NOT NULL DEFAULT 'active',
  metadata TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL, last_seen_at TEXT,
  UNIQUE(tenant_id, principal_id), UNIQUE(tenant_id, email));
CREATE TABLE workspaces (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'production',
  settings TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE tenant_spine_config (tenant_id TEXT PRIMARY KEY, domains TEXT, industry TEXT, department TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  schema_version TEXT DEFAULT 'v1', connected_connectors TEXT DEFAULT '[]', subscription_tier TEXT DEFAULT 'free');
CREATE TABLE spine_entities (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, entity_type TEXT NOT NULL, name TEXT NOT NULL,
  status TEXT DEFAULT 'active', metadata TEXT, source_tool TEXT, source_id TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP, data TEXT, source TEXT);
CREATE TABLE entity_spine (entity_spine_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, canonical_type TEXT NOT NULL,
  canonical_key TEXT NOT NULL, display_label TEXT NOT NULL, lifecycle_state TEXT, owner_user_id TEXT, primary_workspace_id TEXT,
  attributes_json TEXT NOT NULL DEFAULT '{}', classifications_json TEXT NOT NULL DEFAULT '[]',
  source_summary_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT);
CREATE TABLE active_work_context (tenant_id TEXT NOT NULL, user_id TEXT NOT NULL, context_id TEXT NOT NULL, role TEXT NOT NULL,
  department TEXT, route TEXT NOT NULL, view_id TEXT NOT NULL, context_type TEXT, entity_type TEXT, entity_id TEXT, work_id TEXT,
  event_type TEXT NOT NULL, event_id TEXT NOT NULL, occurred_at TEXT NOT NULL, correlation_id TEXT,
  metadata TEXT NOT NULL DEFAULT '{}', updated_at TEXT NOT NULL, expires_at TEXT NOT NULL, PRIMARY KEY (tenant_id, user_id));
CREATE TABLE tenant_integrations (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, provider_config_key TEXT NOT NULL,
  nango_connection_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active', created_by TEXT, workspace_id TEXT, metadata TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE tenant_view_registry (tenant_id TEXT NOT NULL, view_id TEXT NOT NULL, view_version INTEGER NOT NULL DEFAULT 1,
  package_id TEXT NOT NULL, department_key TEXT NOT NULL, view_name TEXT NOT NULL, ui_pattern TEXT NOT NULL, root_entity_type TEXT,
  route_template TEXT NOT NULL, accepted_anchor_types_json TEXT NOT NULL DEFAULT '[]', data_contract_json TEXT NOT NULL,
  projection_query_json TEXT NOT NULL, fetch_plan_json TEXT NOT NULL, field_projection_json TEXT NOT NULL DEFAULT '{}',
  action_projection_json TEXT NOT NULL DEFAULT '{}', memory_policy_json TEXT NOT NULL DEFAULT '{}',
  evidence_policy_json TEXT NOT NULL DEFAULT '{}', cache_policy_json TEXT NOT NULL DEFAULT '{}',
  freshness_policy_json TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL, PRIMARY KEY (tenant_id, view_id, view_version));
CREATE TABLE source_links (source_link_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, entity_spine_id TEXT, parent_source_link_id TEXT,
  source_type TEXT NOT NULL, source_layer TEXT NOT NULL, source_ref TEXT NOT NULL, source_chunk_ref TEXT, source_page_ref TEXT,
  source_timestamp_ref TEXT, link_reason TEXT NOT NULL, relevance_confidence REAL, linked_by TEXT NOT NULL, linked_by_user_id TEXT,
  approved_by_user_id TEXT, approval_id TEXT, is_primary INTEGER NOT NULL DEFAULT 0, display_label TEXT NOT NULL, thumbnail_url TEXT,
  preview_text TEXT, source_metadata_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL, expires_at TEXT);
`;

type Param = string | number | null;
function d1(raw: DatabaseSync) {
  const statement = (sql: string, params: Param[]) => ({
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
  });
  return {
    prepare(sql: string) {
      return { ...statement(sql, []), bind: (...args: unknown[]) => statement(sql, args as Param[]) };
    },
  };
}

const SECRET = "x".repeat(48);
async function token(sub: string, email: string): Promise<string> {
  const enc = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = enc({ alg: "HS256", typ: "JWT" });
  const payload = enc({ iss: DEMO_HARNESS_ISSUER, sub, email, exp: Math.floor(Date.now() / 1000) + 600 });
  return `${header}.${payload}.${await signDemoHarnessSegment(SECRET, `${header}.${payload}`)}`;
}
function env(raw: DatabaseSync) {
  return {
    ENVIRONMENT: "test",
    DEMO_AUTH_SECRET: SECRET,
    DB: d1(raw),
    PROJECTION_INLINE_RESOLVERS: "true",
    RATE_LIMITS: { get: vi.fn(async () => "0"), put: vi.fn(async () => undefined) },
    ALLOWED_ORIGINS: "http://localhost:3099",
  } as any;
}
const ctx = { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;
function call(path: string, bearer: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) {
  return new Request(`https://gateway.test.spineworkspace.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${bearer}`, "content-type": "application/json", ...headers },
    ...(method === "POST" ? { body: JSON.stringify(body ?? {}) } : {}),
  });
}

describe.skipIf(!DatabaseSync)("universal entry through the Gateway (fresh user)", () => {
  it("onboard → Base Workbench → empty valid projection → manual Work → resume", async () => {
    const raw = new DatabaseSync(":memory:");
    raw.exec(DDL);
    const e = env(raw);
    const bearer = await token("fresh-user-1", "fresh1@example.test");

    // No membership: entry is a valid 200 decision; other routes reveal nothing.
    const entry0 = await gateway.fetch(call("/api/v1/entry", bearer), e, ctx);
    expect(entry0.status).toBe(200);
    expect(await entry0.json()).toMatchObject({ decision: "onboard", memberships: [], active_tenant: null });
    const denied = await gateway.fetch(call("/api/v1/projections/profile?view=accounts&projection=account-success", bearer), e, ctx);
    expect(denied.status).toBe(403);
    expect(await denied.json()).toEqual({ error: "No tenant context", code: "TENANT_REQUIRED" });

    const onboard = await gateway.fetch(call("/api/v1/onboarding/workspace", bearer, "POST"), e, ctx);
    expect(onboard.status).toBe(201);
    expect(await onboard.json()).toMatchObject({
      tenant_id: "tenant-fresh-user-1",
      workspace_id: "ws-tenant-fresh-user-1",
      created: true,
      base_workbench_provisioned: true,
      workbench_state: "new_workspace",
    });

    const entry1 = (await (await gateway.fetch(call("/api/v1/entry", bearer), e, ctx)).json()) as any;
    expect(entry1).toMatchObject({
      decision: "resume",
      active_tenant: "tenant-fresh-user-1",
      active_workspace: "ws-tenant-fresh-user-1",
      role: "owner",
      workbench_state: "new_workspace",
      connections_count: 0,
      base_workbench: { provisioned: true },
    });

    // Authorized view whose active-entity requirement is unmet → 200 + empty state.
    const profile = await gateway.fetch(call("/api/v1/projections/profile?view=accounts&projection=account-success", bearer), e, ctx);
    expect(profile.status).toBe(200);
    const profileBody = (await profile.json()) as any;
    expect(profileBody.profile.status).toBe("configured");
    expect(profileBody.profile.emptyState).toMatchObject({ state: "awaiting_context", requirement: "active_entity" });
    expect(profileBody.workbench_state).toBe("new_workspace");
    expect(profileBody.next_actions).toContain("create_work");

    const dash = await gateway.fetch(call("/api/v1/pipeline/entities?limit=5", bearer), e, ctx);
    expect(dash.status).toBe(200);
    expect(await dash.json()).toMatchObject({ entities: [], workbench_state: "new_workspace" });

    const myWork0 = (await (await gateway.fetch(call("/api/v1/work", bearer), e, ctx)).json()) as any;
    expect(myWork0).toMatchObject({ items: [], workbench_state: "new_workspace", empty: true });

    const created = await gateway.fetch(
      call("/api/v1/work", bearer, "POST", { title: "First Work", objective: "Ship the pilot", due_date: "2026-11-15", note: "Kickoff" }),
      e,
      ctx
    );
    expect(created.status).toBe(201);
    const work = ((await created.json()) as any).work;
    const myWork1 = (await (await gateway.fetch(call("/api/v1/work", bearer), e, ctx)).json()) as any;
    expect(myWork1.items.map((i: any) => i.id)).toEqual([work.id]);
    expect(myWork1.workbench_state).toBe("unpopulated");

    const entry2 = (await (await gateway.fetch(call("/api/v1/entry", bearer), e, ctx)).json()) as any;
    expect(entry2).toMatchObject({ decision: "resume", workbench_state: "unpopulated", continuity: { active_work_id: work.id } });

    // Isolation denials remain 403.
    for (const other of ["iw-customer-zero", "tenant-demo-uat-acme"]) {
      const res = await gateway.fetch(call("/api/v1/workbench/actor", bearer, "GET", undefined, { "x-tenant-id": other }), e, ctx);
      expect(res.status).toBe(403);
    }
    expect(raw.prepare("SELECT count(*) AS n FROM tenant_users WHERE tenant_id = 'iw-customer-zero'").get()).toEqual({ n: 0 });
  });

  it("a member of another tenant never sees this tenant's Work", async () => {
    const raw = new DatabaseSync(":memory:");
    raw.exec(DDL);
    const e = env(raw);
    const a = await token("fresh-a", "a@example.test");
    const b = await token("fresh-b", "b@example.test");
    await gateway.fetch(call("/api/v1/onboarding/workspace", a, "POST"), e, ctx);
    await gateway.fetch(call("/api/v1/onboarding/workspace", b, "POST"), e, ctx);
    await gateway.fetch(call("/api/v1/work", a, "POST", { title: "A secret" }), e, ctx);
    const listB = (await (await gateway.fetch(call("/api/v1/work?scope=all", b), e, ctx)).json()) as any;
    expect(listB.items).toEqual([]);
  });

  it("fails closed when workspace scope is missing instead of using the tenant id", async () => {
    const raw = new DatabaseSync(":memory:");
    raw.exec(DDL);
    const e = env(raw);
    const bearer = await token("missing-workspace", "missing@example.test");
    await gateway.fetch(call("/api/v1/onboarding/workspace", bearer, "POST"), e, ctx);
    raw.exec("DELETE FROM workspaces");
    for (const path of [
      "/api/v1/workbench/actor",
      "/api/v1/workbench/template-instances",
      "/api/v1/projections/profile?view=accounts&projection=account-success",
    ]) {
      const response = await gateway.fetch(call(path, bearer), e, ctx);
      expect(response.status, path).toBe(409);
      expect(await response.json()).toMatchObject({ code: "WORKSPACE_UNRESOLVED" });
    }
    const forwarded = vi.fn(async () => new Response("unexpected forwarding"));
    const response = await gateway.fetch(
      call("/api/v1/intelligence/ping", bearer, "GET", undefined, { "x-workspace-id": "forged-workspace" }),
      { ...e, INTELLIGENCE: { fetch: forwarded } }, ctx
    );
    expect(response.status).toBe(409);
    expect(forwarded).not.toHaveBeenCalled();
  });

  it("stamps the runtime workspace instead of accepting a forged workspace header", async () => {
    const raw = new DatabaseSync(":memory:");
    raw.exec(DDL);
    const e = env(raw);
    const bearer = await token("workspace-owner", "owner@example.test");
    const onboard = await gateway.fetch(call("/api/v1/onboarding/workspace", bearer, "POST"), e, ctx);
    const provisioned = await onboard.json() as { workspace_id: string; tenant_id: string };
    const response = await gateway.fetch(
      call("/api/v1/workbench/actor", bearer, "GET", undefined, {
        "x-workspace-id": "forged-workspace", "x-user-role": "admin", "x-actor-access": "admin",
      }), e, ctx
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      workspace_id: provisioned.workspace_id, tenant_id: provisioned.tenant_id, roles: ["owner"],
    });
    const forwarded = vi.fn(async (request: Request) => Response.json({
      workspace: request.headers.get("x-workspace-id"), access: request.headers.get("x-actor-access"),
    }));
    const proxyResponse = await gateway.fetch(
      call("/api/v1/intelligence/ping", bearer, "GET", undefined, { "x-workspace-id": "forged-workspace" }),
      { ...e, INTELLIGENCE: { fetch: forwarded } }, ctx
    );
    expect(proxyResponse.status).toBe(200);
    expect(await proxyResponse.json()).toEqual({ workspace: provisioned.workspace_id, access: "admin" });
  });

});
