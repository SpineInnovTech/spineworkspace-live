import { DatabaseSync } from "node:sqlite";
import { compileTestOnboardingSchema } from "../../scripts/release/test-onboarding-schema.mjs";
import { compileTestDataSchema } from "../../scripts/release/test-data-schema.mjs";
import { afterEach, expect, it, vi } from "vitest";
const identity = vi.hoisted(() => ({ host: "chatgpt" as string | undefined, scope: "continuity:read continuity:write" }));
vi.mock("../../services/gateway/src/lib/jwt", () => ({
  verifyJWT: async () => ({
    valid: true,
    payload: {
      // Bound to this resource like a real One Auth access key (iss/aud/exp
      // have been required since the MCP audience check).
      iss: "https://auth.test",
      aud: "https://mcp.test",
      exp: Math.floor(Date.now() / 1000) + 3600,
      tenant_id: "tenant-a",
      sub: "actor-a",
      role: "member",
      scope: identity.scope,
      host_adapter: identity.host,
      client_id: "dyn_hostclient",
    },
  }),
}));
import mcp from "../../services/mcp-connector/src/index";
import pipeline from "../../services/pipeline/src/index";
import { fetchApprovedOrgMemoryFromPipeline } from "../../services/context-fetch/src/pipeline-approved-memory";
type Candidate = { id: string; content_hash: string; content: string; metadata: string };
type RpcResponse = { result: { isError?: boolean; content: Array<{ text: string }> } };
type Catalog = {
  result: { tools: Array<{ name: string; inputSchema: { properties: Record<string, unknown> } }> };
};
type Pending = { data: Candidate[] };
const databases: DatabaseSync[] = [];
afterEach(() => {
  databases.splice(0).forEach((db) => db.close());
  identity.host = "chatgpt";
  identity.scope = "continuity:read continuity:write";
});
function fixture() {
  const sql = new DatabaseSync(":memory:");
  databases.push(sql);
  sql.exec("PRAGMA foreign_keys=ON");
  sql.exec(compileTestOnboardingSchema().sql);
  sql.exec(compileTestDataSchema("operational").sql);
  sql.exec(`INSERT INTO tenants(id,name,slug) VALUES('tenant-a','Synthetic','synthetic');
    INSERT INTO tenant_users(id,principal_id,tenant_id,email,name,role,status) VALUES('membership-a','actor-a','tenant-a','a@example.test','A','member','active');
    INSERT INTO workspaces(id,tenant_id,name,created_at) VALUES('workspace-a','tenant-a','Work','2026-01-01');
    INSERT INTO tenant_spine_config(tenant_id,governance_defaults) VALUES('tenant-a','{"autoPromote":true}');`);
  const statements: string[] = [];
  const db = {
    prepare(query: string) {
      let values: unknown[] = [];
      return {
        bind(...args: unknown[]) {
          values = args;
          return this;
        },
        async run() {
          statements.push(query);
          const r = sql.prepare(query).run(...(values as never[]));
          return { success: true, meta: { changes: Number(r.changes) } };
        },
        async first() {
          return sql.prepare(query).get(...(values as never[])) || null;
        },
        async all() {
          return { success: true, results: sql.prepare(query).all(...(values as never[])) };
        },
      };
    },
    async batch(items: Array<{ run(): Promise<unknown> }>) {
      sql.exec("BEGIN");
      try {
        const results = [];
        for (const item of items) results.push(await item.run());
        sql.exec("COMMIT");
        return results;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
  const envelopes: unknown[] = [];
  const send = vi.fn(async (body: unknown) => {
    envelopes.push(structuredClone(body));
  });
  const downstream = vi.fn();
  const env = {
    DB: db,
    CACHE_DB: db,
    PIPELINE_QUEUE: { send },
    DLQ_QUEUE: { send: downstream },
    KNOWLEDGE_QUEUE: { send: downstream },
    ACCELERATOR_QUEUE: { send: downstream },
    OAUTH_ISSUER: "https://auth.test",
    OAUTH_RESOURCE: "https://mcp.test",
    ENVIRONMENT: "test",
  };
  const context = { waitUntil: vi.fn(), passThroughOnException: vi.fn() };
  const call = (method: string, args?: Record<string, unknown>) =>
    mcp.fetch(
      new Request("https://mcp.test/", {
        method: "POST",
        headers: {
          authorization: "Bearer a.b.c",
          "content-type": "application/json",
          "x-workspace-id": "forged",
          "x-user-id": "forged",
          "x-user-role": "owner",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: "call",
          method,
          ...(args ? { params: { name: "store_in_spine", arguments: args } } : {}),
        }),
      }),
      env as never,
      context as never
    );
  const input = {
    content_type: "context",
    title: "Acme renewal",
    body: "Host CRM observation",
    source_plane: "host",
    host: "chatgpt",
    provider: "hubspot",
    provider_object_type: "account",
    provider_object_id: "crm-42",
    target_entity_type: "account",
    target_entity_id: "account-a",
    observation: { name: "Acme", arr: 48000, renewal_date: "2027-01-01" },
  };
  const deliver = async (body = envelopes[envelopes.length - 1]) => {
    const ack = vi.fn(),
      retry = vi.fn();
    await pipeline.queue(
      { queue: "pipeline-process-test", messages: [{ body, ack, retry }] } as never,
      env as never
    );
    return { ack, retry };
  };
  const read = (tenant = "tenant-a") =>
    pipeline.fetch(
      new Request("https://pipeline/v1/memory/promotion/pending", {
        headers: { "cf-worker": "test", "x-tenant-id": tenant },
      }),
      env as never,
      context as never
    );
  const approve = (candidate: { id: string; content_hash: string }, reviewer: string) =>
    pipeline.fetch(
      new Request("https://pipeline/v1/memory/promotion/decision", {
        method: "POST",
        headers: {
          "cf-worker": "test",
          "x-tenant-id": "tenant-a",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          memory_id: candidate.id,
          content_hash: candidate.content_hash,
          reviewer_id: reviewer,
          decision: "approve",
        }),
      }),
      env as never,
      context as never
    );
  const approved = (tenant = "tenant-a", entitySpineId?: string) =>
    fetchApprovedOrgMemoryFromPipeline(
      { fetch: (req: Request) => pipeline.fetch(req, env as never, context as never) } as Fetcher,
      tenant,
      { entitySpineId }
    );
  return {
    sql,
    statements,
    call,
    input,
    envelopes,
    send,
    downstream,
    deliver,
    read,
    approve,
    approved,
  };
}
it.each(["continuity:read continuity:write", "continuity:read continuity:observe"])("delivers CRM evidence into durable review before approved context readback with %s", async (scope) => {
  identity.scope = scope;
  const f = fixture();
  const catalog = (await (await f.call("tools/list")).json()) as Catalog;
  expect(
    catalog.result.tools.find((t) => t.name === "store_in_spine")?.inputSchema.properties
      .observation
  ).toBeTruthy();
  const submitted = (await (await f.call("tools/call", f.input)).json()) as RpcResponse;
  expect(submitted.result.isError).not.toBe(true);
  expect(JSON.parse(submitted.result.content[0].text)).toMatchObject({
    status: "observation_queued",
    canonical: false,
    host: "chatgpt",
    submitted_by_client_id: "dyn_hostclient",
  });
  expect(f.envelopes[0]).toMatchObject({
    tenant_id: "tenant-a",
    metadata: {
      actor_id: "actor-a",
      workspace_id: "workspace-a",
      host: "chatgpt",
      oauth_client_id: "dyn_hostclient",
    },
  });
  expect((await f.deliver()).ack).toHaveBeenCalledOnce();
  const pending = (await (await f.read()).json()) as Pending;
  expect(pending.data).toHaveLength(1);
  // The person, the verified host and the submitting client stay distinct.
  expect(JSON.parse(pending.data[0].metadata)).toMatchObject({
    initiated_by_user_id: "actor-a",
    executing_host_id: "chatgpt",
    submitted_by_client_id: "dyn_hostclient",
  });
  expect(JSON.parse(pending.data[0].content).observation).toMatchObject({
    arr: 48000,
    renewal_date: "2027-01-01",
  });
  expect(await f.approved()).toEqual([]);
  expect(((await (await f.read("foreign-tenant")).json()) as Pending).data).toEqual([]);
  expect((await f.approve(pending.data[0], "actor-a")).status).toBe(403);
  expect((await f.approve(pending.data[0], "reviewer-b")).status).toBe(200);
  // The approval record names all four: initiator, host, client, approver.
  const decided = f.sql
    .prepare("SELECT requested_by, approved_by, metadata FROM org_memory WHERE id = ?")
    .get(pending.data[0].id) as { requested_by: string; approved_by: string; metadata: string };
  expect(decided).toMatchObject({ requested_by: "actor-a", approved_by: "reviewer-b" });
  expect(JSON.parse(decided.metadata)).toMatchObject({
    executing_host_id: "chatgpt",
    submitted_by_client_id: "dyn_hostclient",
  });
  expect(await f.approved()).toHaveLength(1);
  expect(await f.approved("tenant-a", "account-a")).toHaveLength(1);
  expect(await f.approved("tenant-a", "another-account")).toEqual([]);
  expect(await f.approved("foreign-tenant")).toEqual([]);
  expect(f.downstream).not.toHaveBeenCalled();
  expect(f.statements.some((q) => /INSERT INTO (spine_|grow_|run_|build_|cross_)/i.test(q))).toBe(
    false
  );
});
it("deduplicates exact redelivery and preserves approved content when the source changes", async () => {
  const f = fixture();
  await f.call("tools/call", f.input);
  await f.deliver();
  const first = ((await (await f.read()).json()) as Pending).data[0];
  await f.approve(first, "reviewer-b");
  await f.deliver();
  await f.call("tools/call", f.input);
  await f.deliver();
  expect(f.sql.prepare("SELECT count(*) AS n FROM org_memory").get()).toMatchObject({ n: 1 });
  await f.call("tools/call", { ...f.input, observation: { ...f.input.observation, arr: 64000 } });
  await f.deliver();
  const pending = ((await (await f.read()).json()) as Pending).data;
  expect(pending).toHaveLength(1);
  expect(pending[0].id).not.toBe(first.id);
  expect(JSON.parse(pending[0].metadata).supersedes_candidate_id).toBe(first.id);
  expect((await f.approved())[0].content).toBe(first.content);
});
it("denies revoked membership, forged host ownership and nested credentials", async () => {
  const f = fixture();
  for (const input of [
    { ...f.input, host: "devin" },
    { ...f.input, observation: { nested: { access_token: "must-not-store" } } },
    { ...f.input, tenant_id: "foreign" },
    { ...f.input, target_layer: "personal" },
    { ...f.input, observation: { a: [{ b: { c: { d: [{ access_token: "must-not-store" }] } } }] } },
  ]) {
    const result = (await (await f.call("tools/call", input)).json()) as RpcResponse;
    expect(result.result.isError).toBe(true);
  }
  expect(f.send).not.toHaveBeenCalled();
  f.sql.exec("UPDATE tenant_users SET status='revoked'");
  expect((await f.call("tools/call", f.input)).status).toBe(401);
});
it("retries rather than acknowledging when candidate/audit persistence fails", async () => {
  const f = fixture();
  await f.call("tools/call", f.input);
  f.sql.exec("DROP TABLE memory_promotion_audit");
  const result = await f.deliver();
  expect(result.ack).not.toHaveBeenCalled();
  expect(result.retry).toHaveBeenCalledOnce();
  expect(f.sql.prepare("SELECT count(*) AS n FROM org_memory").get()).toMatchObject({ n: 0 });
});

it("records an unbound client host label as a claim without granting host authority", async () => {
  identity.host = undefined;
  const f = fixture();
  const response = (await (await f.call("tools/call", f.input)).json()) as RpcResponse;
  expect(response.result.isError).not.toBe(true);
  expect(f.envelopes[0]).toMatchObject({
    metadata: { host: null, oauth_client_id: "dyn_hostclient" },
    payload: { _host: null, reported_host: "chatgpt" },
  });
  await f.deliver();
  const pending = ((await (await f.read()).json()) as Pending).data;
  expect(pending).toHaveLength(1);
  // The submitting client is known; the reported label never becomes the host.
  expect(JSON.parse(pending[0].metadata)).toMatchObject({
    initiated_by_user_id: "actor-a",
    executing_host_id: null,
    submitted_by_client_id: "dyn_hostclient",
    reported_host: "chatgpt",
  });
});
it("stages AI-origin messages at later stages and retries missing provenance", async () => {
  const f = fixture();
  await f.call("tools/call", f.input);
  const message = f.envelopes[0] as {
    metadata: Record<string, unknown>;
    payload: Record<string, unknown>;
  };
  const delivered = await f.deliver({
    ...message,
    source_type: "provider_extract",
    stage: "sectorize",
  });
  expect(delivered.ack).toHaveBeenCalledOnce();
  expect(f.downstream).not.toHaveBeenCalled();
  expect(await f.approved()).toEqual([]);
  const denied = await f.deliver({
    ...message,
    metadata: { ...message.metadata, actor_id: undefined },
  });
  expect(denied.ack).not.toHaveBeenCalled();
  expect(denied.retry).toHaveBeenCalledOnce();
});
