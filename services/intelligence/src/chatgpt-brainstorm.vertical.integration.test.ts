/** Secret-free Flow C integration proof; not deployed ChatGPT-history access. */
import { beforeEach, describe, expect, it } from "vitest";
import { triageAuthorizedChatGptReference } from "./triage/chatgpt-brainstorm-reference";
import { loadAuthorizedIntegrationFixture } from "../../loader/src/authorized-integration-fixture";
import { normalize } from "../../pipeline/src/normalizer/normalize";
import { writeToEntityCache } from "../../pipeline/src/index";
import { upsertActiveContext } from "../../mcp-connector/src/active-context";
import { dispatchBridgeTool } from "../../mcp-connector/src/continuity-bridge";

let DatabaseSync: any = null;
try {
  DatabaseSync = (process as any).getBuiltinModule?.("node:sqlite")?.DatabaseSync ?? null;
} catch {
  DatabaseSync = null;
}
const integrationDescribe = DatabaseSync ? describe : describe.skip;

function makeD1(db: any): D1Database {
  return {
    prepare(sql: string) {
      let params: unknown[] = [];
      const statement: any = {
        bind(...values: unknown[]) {
          params = values;
          return statement;
        },
        async run() {
          db.prepare(sql).run(...params);
          return { success: true, meta: {} };
        },
        async first<T>() {
          return (db.prepare(sql).get(...params) ?? null) as T | null;
        },
        async all<T>() {
          return { results: db.prepare(sql).all(...params) as T[], success: true, meta: {} };
        },
      };
      return statement;
    },
  } as unknown as D1Database;
}

const tenantA = "11111111-1111-4111-8111-111111111111";
const tenantB = "22222222-2222-4222-8222-222222222222";
const workContextId = "33333333-3333-4333-8333-333333333333";
const reference = {
  tenant_id: tenantA,
  principal_id: "user-a",
  consent: "explicit-reference-handoff" as const,
  host: "chatgpt" as const,
  reference_id: "chat-window-42",
  reference_url: "https://chatgpt.com/c/example-authorized-reference",
  title: "Customer Zero brainstorming",
  authorized_excerpt: "Customer Zero should validate citation-preserving tenant isolation first.",
  observed_at: "2026-08-13T06:00:00.000Z",
  work_context_id: workContextId,
};
const log = { info() {}, warn() {}, error() {} } as any;

integrationDescribe("ChatGPT host reference -> Brainstorming -> Triage -> MCP context", () => {
  let db: any;
  let d1: D1Database;
  let kv: KVNamespace;

  beforeEach(() => {
    db = new DatabaseSync(":memory:");
    db.exec(`
      CREATE TABLE brainstorming_candidates (
        id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, principal_id TEXT NOT NULL,
        title TEXT NOT NULL, novel_content TEXT NOT NULL, content_hash TEXT NOT NULL,
        source_host TEXT NOT NULL, source_reference_id TEXT NOT NULL,
        source_reference_url TEXT NOT NULL, observed_at TEXT NOT NULL,
        triage_status TEXT NOT NULL, promotion_status TEXT NOT NULL, created_at TEXT NOT NULL,
        work_context_id TEXT NOT NULL, UNIQUE (tenant_id, content_hash)
      );
      CREATE TABLE brainstorming_candidate_citations (
        candidate_id TEXT NOT NULL, tenant_id TEXT NOT NULL, reference_id TEXT NOT NULL,
        reference_url TEXT NOT NULL, observed_at TEXT NOT NULL,
        UNIQUE (candidate_id, reference_id)
      );
      CREATE TABLE active_work_context (
        tenant_id TEXT NOT NULL, user_id TEXT NOT NULL, context_id TEXT NOT NULL,
        role TEXT, department TEXT, route TEXT, view_id TEXT, context_type TEXT,
        entity_type TEXT, entity_id TEXT, work_id TEXT, event_type TEXT, event_id TEXT,
        occurred_at TEXT, correlation_id TEXT, metadata TEXT, updated_at TEXT, expires_at TEXT,
        PRIMARY KEY (tenant_id, user_id)
      );
      CREATE TABLE canonical_versions (dedup_key TEXT PRIMARY KEY, version INTEGER NOT NULL, updated_at TEXT);
      CREATE TABLE grow_data (id TEXT PRIMARY KEY, tenant_id TEXT, type TEXT, name TEXT, status TEXT, data TEXT, source_tool TEXT, source_id TEXT, created_at TEXT, updated_at TEXT, health TEXT, health_score REAL, arr REAL, mrr REAL, arr_growth_pct REAL, industry TEXT, region TEXT, tier TEXT, csm TEXT, owner TEXT, stage TEXT, value REAL, probability REAL, close_date TEXT, renewal_date TEXT, renewal_days_remaining REAL, churn_risk TEXT, churn_probability REAL, severity TEXT, priority TEXT, score REAL, nps REAL, last_activity TEXT, last_qbr TEXT, champion_active INTEGER, open_tickets REAL, p1_tickets REAL);
      CREATE TABLE cross_data (id TEXT PRIMARY KEY, tenant_id TEXT, type TEXT, name TEXT, status TEXT, data TEXT, source_tool TEXT, source_id TEXT, created_at TEXT, updated_at TEXT, priority TEXT, source_surface TEXT, routed_to TEXT, severity TEXT, domain TEXT, primary_surface TEXT, confidence REAL, category TEXT);
    `);
    d1 = makeD1(db);
    kv = { get: async () => null, put: async () => undefined } as unknown as KVNamespace;
  });

  it("stores only novel governed candidate material and grounds an MCP read with citation", async () => {
    const actor = { tenant_id: tenantA, principal_id: "user-a" };
    const flowA = loadAuthorizedIntegrationFixture(
      actor,
      {
        flow: "A",
        tenant_id: tenantA,
        principal_id: "user-a",
        consent: "explicit-item-handoff",
        source: "fixture-crm",
        source_reference: "https://fixture.invalid/crm/account-7",
        observed_at: "2026-08-13T05:58:00.000Z",
        work_context_id: workContextId,
        external_id: "account-7",
        account_name: "Example Co",
        arr: 125000,
      },
      "trace-flow-a"
    );
    const flowB = loadAuthorizedIntegrationFixture(
      actor,
      {
        flow: "B",
        tenant_id: tenantA,
        principal_id: "user-a",
        consent: "explicit-item-handoff",
        source: "fixture-document",
        source_reference: "https://fixture.invalid/docs/brief-9",
        observed_at: "2026-08-13T05:59:00.000Z",
        work_context_id: workContextId,
        external_id: "brief-9",
        title: "Customer Zero brief",
        authorized_excerpt: "Validate isolation before expansion.",
      },
      "trace-flow-b"
    );
    const normalizedA = await normalize("account", flowA.payload, d1, undefined, {
      tenant_id: tenantA,
      source: flowA.source,
    });
    const normalizedB = await normalize("event", flowB.payload, d1, undefined, {
      tenant_id: tenantA,
      source: flowB.source,
    });
    expect(normalizedA.success).toBe(true);
    expect(normalizedB.success).toBe(true);
    await writeToEntityCache(d1, kv, {
      id: (normalizedA.normalized_data as any).account_id,
      tenant_id: tenantA,
      type: "account",
      source_tool: flowA.source,
      source_id: "account-7",
      data: normalizedA.normalized_data,
    } as any);
    await writeToEntityCache(d1, kv, {
      id: crypto.randomUUID(),
      tenant_id: tenantA,
      type: "event",
      source_tool: flowB.source,
      source_id: "brief-9",
      data: normalizedB.normalized_data,
    } as any);
    const routedRequests: any[] = [];
    const reasoningRouter = {
      route: async (request: any) => {
        routedRequests.push(request);
        return {
          route_id: "route-triage-1",
          boundary: "omniroute-policy-adapter",
          policy: request.policy,
        };
      },
    };
    const novel = await triageAuthorizedChatGptReference(
      d1,
      { tenant_id: tenantA, principal_id: "user-a" },
      reference,
      reasoningRouter
    );
    expect(novel).toMatchObject({
      disposition: "novel_candidate",
      promotion_status: "pending_governance",
      reasoning_route: { route_id: "route-triage-1", policy: "tenant-purpose-policy.v1" },
    });
    expect(routedRequests).toHaveLength(1);
    expect(routedRequests[0]).toMatchObject({
      tenant_id: tenantA,
      principal_id: "user-a",
      purpose: "brainstorming-triage",
    });
    expect(JSON.stringify(routedRequests[0])).not.toContain(reference.authorized_excerpt);
    expect(JSON.stringify(routedRequests[0])).not.toMatch(/token|password|secret/i);

    const duplicate = await triageAuthorizedChatGptReference(
      d1,
      { tenant_id: tenantA, principal_id: "user-a" },
      {
        ...reference,
        reference_id: "chat-window-43",
        reference_url: "https://chatgpt.com/c/second-authorized-reference",
      }
    );
    expect(duplicate).toMatchObject({ disposition: "duplicate", candidate_id: novel.candidate_id });
    expect(
      db
        .prepare("SELECT COUNT(*) AS count FROM brainstorming_candidates WHERE tenant_id = ?")
        .get(tenantA).count
    ).toBe(1);
    expect(
      db
        .prepare(
          "SELECT COUNT(*) AS count FROM brainstorming_candidate_citations WHERE candidate_id = ?"
        )
        .get(novel.candidate_id).count
    ).toBe(2);
    expect(
      db
        .prepare("SELECT COUNT(*) AS count FROM brainstorming_candidates WHERE tenant_id = ?")
        .get(tenantB).count
    ).toBe(0);

    await upsertActiveContext(
      d1,
      { tenantId: tenantA, userId: "user-a", role: "member" },
      {
        eventId: "brainstorm-candidate-focused",
        route: "/personal/brainstorming",
        viewId: "brainstorming",
        contextType: "brainstorming-candidate",
        entityType: "brainstorming-candidate",
        entityId: novel.candidate_id,
        eventType: "evidence.attached",
        occurredAt: reference.observed_at,
        metadata: {
          entityName: reference.title,
          source: "chatgpt-reference",
          sourceReference: reference.reference_url,
          sourceObservedAt: reference.observed_at,
          relatedReferences: [
            {
              type: "structured-record",
              id: "account-7",
              source: "fixture-crm",
              referenceUrl: "https://fixture.invalid/crm/account-7",
              observedAt: "2026-08-13T05:58:00.000Z",
            },
            {
              type: "document",
              id: "brief-9",
              source: "fixture-document",
              referenceUrl: "https://fixture.invalid/docs/brief-9",
              observedAt: "2026-08-13T05:59:00.000Z",
            },
          ],
        },
      }
    );
    const mcp = (await dispatchBridgeTool(
      "get_context",
      { context_type: "brainstorming-candidate", context_id: novel.candidate_id },
      { DB: d1 } as any,
      { tenant_id: tenantA, user_id: "user-a", roles: ["member"] },
      log
    )) as any;
    expect(mcp.policy).toBe("continuity.minimum-necessary.v1");
    expect(mcp.facts[0].evidenceRefs[0]).toMatchObject({
      id: reference.reference_url,
      source: "chatgpt-reference",
      observedAt: reference.observed_at,
    });
    expect(mcp.facts.map((fact: any) => fact.evidenceRefs[0].source)).toEqual([
      "chatgpt-reference",
      "fixture-crm",
      "fixture-document",
    ]);
    expect(
      db.prepare("SELECT COUNT(*) AS count FROM grow_data WHERE tenant_id = ?").get(tenantA).count
    ).toBe(1);
    expect(
      db.prepare("SELECT COUNT(*) AS count FROM cross_data WHERE tenant_id = ?").get(tenantA).count
    ).toBe(1);
    expect(
      db.prepare("SELECT COUNT(*) AS count FROM grow_data WHERE tenant_id = ?").get(tenantB).count
    ).toBe(0);
    const bounded = JSON.stringify(mcp);
    expect(bounded).not.toContain(reference.authorized_excerpt);
    expect(bounded).not.toMatch(/access_token|password|client_secret/i);

    await expect(
      dispatchBridgeTool(
        "get_context",
        { context_type: "brainstorming-candidate", context_id: novel.candidate_id },
        { DB: d1 } as any,
        { tenant_id: tenantB, user_id: "user-b", roles: ["member"] },
        log
      )
    ).rejects.toThrow("No active work context");
  });

  it("fails closed without matching tenant, principal, consent, or credential-free input", async () => {
    await expect(
      triageAuthorizedChatGptReference(
        d1,
        { tenant_id: tenantB, principal_id: "user-a" },
        reference
      )
    ).rejects.toThrow("authenticated tenant");
    await expect(
      triageAuthorizedChatGptReference(
        d1,
        { tenant_id: tenantA, principal_id: "user-b" },
        reference
      )
    ).rejects.toThrow("authenticated principal");
    await expect(
      triageAuthorizedChatGptReference(
        d1,
        { tenant_id: tenantA, principal_id: "user-a" },
        { ...reference, consent: "silent" }
      )
    ).rejects.toThrow();
    await expect(
      triageAuthorizedChatGptReference(
        d1,
        { tenant_id: tenantA, principal_id: "user-a" },
        { ...reference, access_token: "must-not-cross" }
      )
    ).rejects.toThrow("Forbidden credential material");
  });
});
