import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { URL as NodeURL } from "node:url";
import { afterEach, expect, it, vi } from "vitest";
import type { PipelineQueueMessage } from "@spineworkspace/types";
import connectorWorker from "../../connector/src/index";
import governWorker from "../../govern/src/runtime";
import hermesWorker from "../../hermes/src/index";
import loaderWorker from "../../loader/src/index";
import normalizer from "../../pipeline/src/normalizer/index";
import pipeline from "../../pipeline/src/index";
import { executionContext, RecordingKv } from "../../conformance/src/lib/chain-harness";
import { PERSONAL_HUBSPOT_GRANTS, routePersonalHubSpotCompany } from "./personal-hubspot-company";

const { continuityRows, companyRows } = vi.hoisted(() => ({
  continuityRows: [] as Record<string, unknown>[],
  companyRows: [] as Record<string, unknown>[],
}));
vi.mock("@neondatabase/serverless", () => ({
  neon: () => {
    const sql = (parts: TemplateStringsArray, ...values: unknown[]) => {
      const query = parts.join("?");
      if (query.includes("INSERT INTO spine_entities (")) {
        companyRows.push({ canonicalId: values[1], tenantId: values[3], sourceId: values[18] });
      }
      if (query.includes("INSERT INTO spine.continuity_runs")) {
        continuityRows.push({
          run_id: values[1], tenant_id: values[2], work_id: values[3], execution_id: values[18],
          reconciliation_id: values[29], reconciliation_state: values[30], write_revision: values[39],
          write_intent_id: values[40],
        });
      }
      if (query.includes("FROM spine.continuity_runs")) {
        if (query.includes("WHERE run_id")) {
          return Promise.resolve(continuityRows.filter(row => row.run_id === values[0] && row.tenant_id === values[1]));
        }
        return Promise.resolve(continuityRows.filter(row =>
          row.tenant_id === values[0] && row.work_id === values[1] && row.reconciliation_id === values[2]));
      }
      return Promise.resolve([]);
    };
    return Object.assign(sql, { transaction: (queries: Promise<unknown>[]) => Promise.all(queries) });
  },
}));

const owner = { tenantId: "fixture-tenant", workspaceId: "fixture-workspace", actorId: "fixture-owner" };
const intent = "11111111-1111-4111-8111-111111111111";
const company = "71021";
const work = "fixture-work";
const secret = "fixture-service-secret";
const update = "Verified fixture description";
const edgeId = `hubspot:account:${owner.tenantId}:${encodeURIComponent(`hubspot:42:${company}`)}`;

function database(raw: DatabaseSync) {
  function prepare(sql: string, values: SQLInputValue[] = []) {
    function boundStatement() {
      if (!/\?\d/.test(sql)) return { statement: raw.prepare(sql), params: values };
      // D1 binds numbered placeholders positionally. Node 22 SQLite treats
      // them as names, so keep their indexes when translating to bare placeholders.
      let maxIndex = 0;
      const params: SQLInputValue[] = [];
      const text = sql.replace(/\?(\d+)?/g, (_, number: string | undefined) => {
        const index = number === undefined ? maxIndex + 1 : Number(number);
        maxIndex = Math.max(maxIndex, index);
        if (index < 1 || index > values.length) throw new Error("Missing fixture bind value");
        params.push(values[index - 1]);
        return "?";
      });
      return { statement: raw.prepare(text), params };
    }
    return {
      bind: (...args: SQLInputValue[]) => prepare(sql, args),
      async first() {
        const { statement, params } = boundStatement();
        return statement.get(...params) ?? null;
      },
      async all() {
        const { statement, params } = boundStatement();
        return { results: statement.all(...params) };
      },
      async run() {
        const { statement, params } = boundStatement();
        return { success: true, meta: { changes: Number(statement.run(...params).changes) } };
      },
    };
  }
  return {
    prepare,
    async batch(statements: ReturnType<typeof prepare>[]) {
      raw.exec("BEGIN");
      try {
        const results = [];
        for (const stmt of statements) results.push(await stmt.run());
        raw.exec("COMMIT");
        return results;
      } catch (error) {
        raw.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

afterEach(() => { vi.unstubAllGlobals(); continuityRows.length = 0; companyRows.length = 0; });

it("grants one personal company, ingests it, verifies a governed update and resumes the same Work", async () => {
  const edge = new DatabaseSync(":memory:");
  const authority = new DatabaseSync(":memory:");
  try {
    const load = (file: string) => readFileSync(new NodeURL(`../../../${file}`, import.meta.url), "utf8");
    const migration = (file: string) => load(`sql-migrations/d1/${file}.sql`);
    authority.exec(migration("013_capability_fabric_authority"));
    edge.exec(migration("013_capability_fabric_authority"));
    edge.exec(migration("014_connection_binding_authorization_status"));
    edge.exec(migration("031_managed_connection_intents"));
    edge.exec(migration("033_personal_hubspot_company_grants"));
    edge.exec(load("services/pipeline/migrations/0003_entity_spine.sql"));
    edge.exec(load("services/pipeline/migrations/0013_domain_data_tenant_id.sql"));
    edge.exec(`
      CREATE TABLE tenant_users (id TEXT PRIMARY KEY, principal_id TEXT, tenant_id TEXT, role TEXT, status TEXT);
      CREATE TABLE workspaces (id TEXT PRIMARY KEY, tenant_id TEXT, created_at TEXT);
      CREATE TABLE tenant_integrations (tenant_id TEXT, provider_config_key TEXT, nango_connection_id TEXT, status TEXT, metadata TEXT, updated_at TEXT);
      CREATE TABLE entity_spine (entity_spine_id TEXT, tenant_id TEXT, primary_workspace_id TEXT, owner_user_id TEXT,
        display_label TEXT, lifecycle_state TEXT, canonical_type TEXT, deleted_at TEXT);
    `);
    edge.prepare("INSERT INTO tenant_users VALUES ('owner-membership', ?, ?, 'Owner', 'active')").run(owner.actorId, owner.tenantId);
    edge.prepare("INSERT INTO workspaces VALUES (?, ?, '2026-01-01')").run(owner.workspaceId, owner.tenantId);
    edge.prepare("INSERT INTO entity_spine VALUES (?, ?, ?, ?, 'Follow up on the selected company', 'active', 'work', NULL)")
      .run(work, owner.tenantId, owner.workspaceId, owner.actorId);
    edge.prepare(`INSERT INTO managed_connection_intents VALUES (?, ?, ?, ?, 'hubspot', 'hubspot-nango-personal-v1',
      'development', 1, 1, '2026-01-01', '2026-01-01')`).run(intent, owner.tenantId, owner.workspaceId, owner.actorId);
    const db = database(edge);
    const auth = database(authority);
    const messages: PipelineQueueMessage[] = [];
    const promotionMessages: PipelineQueueMessage[] = [];
    const tags = { end_user_id: intent, spine_connection_mode: "personal", spine_intent_version: "1" };
    const broker = { connection_id: "fixture-broker-id", provider: "hubspot", provider_config_key: "hubspot-personal-test", tags, errors: [] };
    const providerCalls: string[] = [];
    let description = "Before";
    let portal: number | undefined = 42;
    let scopes = ["crm.objects.companies.read", "crm.objects.companies.write"];
    let misread = false;
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      const url = new URL(input);
      if (url.origin === "https://broker.fixture") {
        if (url.pathname === "/connections") {
          expect(url.searchParams.get("tags[end_user_id]")).toBe(intent);
          return Response.json({ connections: [broker] });
        }
        expect(url.pathname).toBe("/connections/fixture-broker-id");
        return Response.json({
          ...broker,
          credentials: {
            access_token: "synthetic-hubspot-token",
            raw: { hub_id: portal, scopes },
          },
        });
      }
      expect(url.origin).toBe("https://api.hubapi.com");
      expect(url.pathname).toBe(`/crm/v3/objects/companies/${company}`);
      expect(new Headers(init?.headers).get("authorization")).toBe("Bearer synthetic-hubspot-token");
      providerCalls.push(init?.method ?? "GET");
      if (init?.method === "PATCH") description = JSON.parse(String(init.body)).properties.description;
      return Response.json({
        id: company, archived: false,
        properties: { name: "Fixture Company", website: "fixture.example", description: misread && init?.method === "GET" ? "Unchanged" : description },
      });
    });
    const waits = executionContext();
    const ctx = waits.ctx as never;
    const loader = { fetch: (request: Request) => loaderWorker.fetch(request, {
      EDGE_DB: db, SERVICE_SECRET: secret, NANGO_SECRET_KEY: "synthetic-nango-token",
      NANGO_BASE_URL: "https://broker.fixture", HUBSPOT_PERSONAL_NANGO_INTEGRATION_ID: "hubspot-personal-test",
      PIPELINE_QUEUE: { async send(message: PipelineQueueMessage) { messages.push(message); } },
    } as never) };
    const connector = { fetch: (request: Request) => connectorWorker.fetch(request, {
      EDGE_DB: db, SERVICE_SECRET: secret, LOADER: loader, ENVIRONMENT: "test",
    } as never, ctx) };
    for (const path of ["/api/v1/loader/personal-hubspot/grants", "/internal/personal-hubspot/grants/11111111-1111-4111-8111-111111111111/update"]) {
      expect((await connector.fetch(new Request(`https://connector${path}`, {
        method: "POST", headers: { "x-service-secret": secret }, body: "{}",
      }))).status).toBe(404);
    }
    const govern = { fetch: (request: Request) => governWorker.fetch(request, {
      DB: auth, CONNECTIONS_DB: db, SERVICE_SECRET: secret, APPROVAL_SIGNING_SECRET: "fixture-approval",
      ENVIRONMENT: "test",
    } as never, ctx) };
    const readWorkspaceApprovals = (actor = owner, role = "Owner") => govern.fetch(
      new Request("https://govern/v1/approvals/workspace-queue", { headers: {
        "x-service-secret": secret,
        "x-actor-id": actor.actorId,
        "x-actor-type": "human",
        "x-actor-roles": role,
        "x-tenant-id": actor.tenantId,
        "x-workspace-id": actor.workspaceId,
      } }),
    );
    const pipelinePort = { fetch: (request: Request) => pipeline.fetch(request, {
      SERVICE_SECRET: secret, CACHE: new RecordingKv(), DATABASE_URL: "postgres://fixture.invalid/spine",
      PIPELINE_QUEUE: { async send(message: PipelineQueueMessage) { promotionMessages.push(message); } },
    } as never, ctx) };
    const hermes = { fetch: (request: Request) => hermesWorker.fetch(request, {
      GOVERN: govern, CONNECTOR: connector, SERVICE_SECRET: secret, APPROVAL_SIGNING_SECRET: "fixture-approval",
      EXECUTION_META: new RecordingKv(),
      PIPELINE: pipelinePort,
    } as never, ctx) };
    const env = {
      DB: db, CONNECTOR: connector, GOVERN: govern, HERMES: hermes, PIPELINE: pipelinePort, HUBSPOT_PERSONAL_CONNECTION_ENVIRONMENT: "development",
    } as unknown as Parameters<typeof routePersonalHubSpotCompany>[1];

    const call = (path: string, payload?: unknown, scope = owner, role = "Owner") =>
      routePersonalHubSpotCompany(new Request(`https://gateway.fixture${PERSONAL_HUBSPOT_GRANTS}${path}`, {
        method: payload === undefined ? "GET" : "POST",
        headers: { "content-type": "application/json", "x-actor-id": "forged-request-value" },
        ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
      }), env, scope, role, secret);

    expect((await call("", { companyId: company, actorId: "other" })).status).toBe(400);
    expect((await call("", { companyId: company }, { ...owner, actorId: "other" })).status).toBe(403);
    portal = undefined;
    expect((await call("", { companyId: company, allowUpdate: true })).status).toBe(503);
    portal = 42;
    scopes = ["crm.objects.companies.read"];
    expect((await call("", { companyId: company, allowUpdate: true })).status).toBe(403);
    expect(edge.prepare("SELECT count(*) AS count FROM personal_hubspot_company_grants").get()).toEqual({ count: 0 });
    expect(providerCalls).toEqual([]);
    scopes = [...scopes, "crm.objects.companies.write"];
    const created = await call("", { companyId: company, allowUpdate: true });
    expect(created.status, await created.clone().text()).toBe(201);
    const { grantId } = await created.json() as { grantId: string };
    const prefix = `/${grantId}`;
    expect(await (await call("")).json()).toEqual({ grants: [{ grantId, companyId: company, portalId: "42", allowUpdate: true }] });
    expect(await (await call("", undefined, { ...owner, actorId: "other" })).json()).toEqual({ grants: [] });
    expect(await (await call("", { companyId: company, allowUpdate: true })).json()).toMatchObject({ grantId });
    expect((await call(`${prefix}/intake`, {}, { ...owner, actorId: "other" })).status).toBe(404);
    expect((await call(`${prefix}/intake`, {}, { ...owner, workspaceId: "other" })).status).toBe(404);
    expect((await call(`${prefix}/prepare`, { workId: work, description: update })).status).toBe(409);
    expect(providerCalls).toEqual([]);
    portal = 43;
    expect((await call(`${prefix}/intake`, {})).status).toBe(403);
    portal = 42;
    expect((await call(`${prefix}/intake`, {})).status).toBe(202);
    expect(messages[0]).toMatchObject({ tenant_id: owner.tenantId, payload: { _source_id: company, _hubspot_portal_id: "42" } });
    const ack = vi.fn();
    const retry = vi.fn();
    const pipelineEnv = {
      CACHE_DB: db, CACHE: new RecordingKv(), DATABASE_URL: "postgres://fixture.invalid/spine",
      PIPELINE_QUEUE: { async send(message: PipelineQueueMessage) { messages.push(message); } },
      INTELLIGENCE_QUEUE: { async send() {} }, ACCELERATOR_QUEUE: { async send() {} }, ENABLE_SIGNALS: "false",
    } as unknown as Parameters<typeof normalizer.queue>[1];
    async function drainIntake() {
      for (let stage = 0; stage < 8 && messages.length; stage++) {
        await normalizer.queue({ messages: [{ body: messages.shift(), ack, retry }] } as never, pipelineEnv);
      }
    }
    await drainIntake();
    expect(ack).toHaveBeenCalledTimes(8);
    expect(retry).not.toHaveBeenCalled();
    expect(edge.prepare("SELECT name, source_id FROM grow_data WHERE id = ?").get(edgeId)).toEqual({
      name: "Fixture Company", source_id: company,
    });
    const prepared = await call(`${prefix}/prepare`, { workId: work, description: update });
    expect(prepared.status, await prepared.clone().text()).toBe(201);
    const { planId, decisionId } = await prepared.json() as { planId: string; decisionId: string };
    const approve = { workId: work, planId, decisionId };
    const resume = `${prefix}/resume?workId=${work}&planId=${planId}`;
    const ownQueue = await readWorkspaceApprovals();
    expect(ownQueue.status).toBe(200);
    expect(await ownQueue.json()).toMatchObject({
      scope: { tenantId: owner.tenantId, workspaceId: owner.workspaceId },
      approvals: [{ kind: "personal_hubspot", work: { grantId, workId: work, planId } }],
      truncated: false,
    });
    const otherAdminQueue = await readWorkspaceApprovals({ ...owner, actorId: "other-admin" }, "Admin");
    expect(otherAdminQueue.status).toBe(200);
    const redactedQueue = await otherAdminQueue.json() as { approvals: Array<Record<string, unknown>> };
    expect(redactedQueue.approvals).toHaveLength(1);
    expect(Object.keys(redactedQueue.approvals[0]).sort()).toEqual(["expiresAt", "issuedAt", "kind"]);
    expect(redactedQueue.approvals[0].kind).toBe("personal_hubspot");
    const foreignQueue = await readWorkspaceApprovals({ ...owner, workspaceId: "other-workspace" });
    expect(await foreignQueue.json()).toMatchObject({ approvals: [] });
    expect((await readWorkspaceApprovals(owner, "Member")).status).toBe(403);

    expect(await (await call(resume)).json()).toMatchObject({ work: { id: work }, state: "pending", receipt: null });
    expect((await call(`${prefix}/approve`, approve, owner, "Member")).status).toBe(403);
    expect(providerCalls).toEqual(["GET"]);

    const result = await call(`${prefix}/approve`, approve);
    expect(result.status, await result.clone().text()).toBe(200);
    const { receiptId } = await result.json() as { receiptId: string };
    expect((await waits.settled()).every(result => result.status === "fulfilled")).toBe(true);
    expect(providerCalls).toEqual(["GET", "PATCH", "GET"]);
    const executedQueue = await readWorkspaceApprovals();
    expect(executedQueue.status).toBe(200);
    expect(await executedQueue.json()).toMatchObject({ approvals: [] });
    expect(promotionMessages[0]).toMatchObject({ payload: { chain: { workId: work, reconciliationId: receiptId } } });

    const pendingResume = await call(resume);
    expect(await pendingResume.json()).toMatchObject({ state: "reconciled", continuityRunId: null });
    await normalizer.queue({ messages: [{ body: promotionMessages[0], ack, retry }] } as never, {
      ...pipelineEnv, DATABASE_URL: "postgres://fixture.invalid/spine",
    });
    expect(continuityRows).toHaveLength(1);

    // A fresh HTTP read joins the owned Work to its receipt and the Pipeline run.
    const resumed = await call(resume);
    expect(await resumed.json()).toMatchObject({ work: { id: work }, planId, state: "reconciled", receipt: { id: receiptId }, continuityRunId: continuityRows[0].run_id });
    expect((await call(resume, undefined, { ...owner, actorId: "other" })).status).toBe(404);
    expect((await call(`${prefix}/approve`, approve)).status).toBe(409);
    expect(providerCalls).toEqual(["GET", "PATCH", "GET"]);

    const pending = await call(`${prefix}/prepare`, { workId: work, description: "Another fixture update" });
    expect(pending.status, await pending.clone().text()).toBe(201);
    const other = await pending.json() as { planId: string; decisionId: string };
    misread = true;
    const divergent = await call(`${prefix}/approve`, { workId: work, planId: other.planId, decisionId: other.decisionId });
    expect(await divergent.json()).toMatchObject({ complete: false });
    expect(promotionMessages).toHaveLength(1);
    const beforeRevocation = await call(`${prefix}/prepare`, { workId: work, description: "Revoked before dispatch" });
    expect(beforeRevocation.status).toBe(201);
    const revokedPlan = await beforeRevocation.json() as { planId: string; decisionId: string };
    const providerCallCount = providerCalls.length;
    expect((await call(`${prefix}/revoke`, {})).status).toBe(200);
    expect((await call(`${prefix}/approve`, { workId: work, planId: revokedPlan.planId, decisionId: revokedPlan.decisionId })).status).toBe(404);
    expect((await call(`${prefix}/intake`, {})).status).toBe(404);
    expect(providerCalls).toHaveLength(providerCallCount);

    portal = 43;
    const nextGrant = await call("", { companyId: company });
    expect(nextGrant.status).toBe(201);
    const secondId = (await nextGrant.json() as { grantId: string }).grantId;
    expect((await call(`/${secondId}/intake`, {})).status).toBe(202);
    await drainIntake();
    expect(edge.prepare("SELECT count(*) AS count FROM grow_data WHERE source_id = ?").get(company)).toEqual({ count: 2 });
    expect(companyRows).toMatchObject([
      { tenantId: owner.tenantId, sourceId: company },
      { tenantId: owner.tenantId, sourceId: company },
    ]);
    expect(companyRows[0].canonicalId).not.toBe(companyRows[1].canonicalId);
  } finally {
    edge.close();
    authority.close();
  }
});
