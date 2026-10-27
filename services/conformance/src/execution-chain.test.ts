/**
 * EXEC-CHAIN — governed execution across real service boundaries.
 *
 * This suite drives `crm.account.update` through the actual service
 * entrypoints, not package-level mocks of them:
 *
 *   intent → Govern /v1/capability/prepare → plan + approval_required
 *     → Govern /v1/approvals → single-use token
 *       → Hermes /execute → authority verification against Govern
 *         → Connector /internal/capability/dispatch → provider transport
 *           → Connector /internal/capability/observe → provider read-back
 *             → reconcile → promotion envelope
 *               → Pipeline /v1/promotion/execution-outcome → queue + invalidation
 *
 * The only simulated boundary is the provider transport itself (the LOADER
 * seam), modelled deterministically by {@link ProviderTransport}. A queued
 * promotion is asserted as queued. EXEC-CHAIN-06 proves the queued envelope
 * passes the normalizer execution-outcome gate (not promotion_envelope_invalid).
 * Live Neon canonical write remains unproven in this suite.
 */

import { describe, expect, it } from "vitest";

import { handleExecutionOutcome } from "../../pipeline/src/normalizer/index";
import governRuntime from "../../govern/src/runtime";
import { app as hermesApp } from "../../hermes/src/index";
import connectorApp from "../../connector/src/routes/capability";
import {
  promoteExecutionOutcome,
  type PromotionEnv,
} from "../../pipeline/src/promotion/execution-outcome";

import {
  ACTOR,
  APPROVER,
  APPROVAL_SIGNING_SECRET,
  ChainDb,
  ProviderTransport,
  RecordingKv,
  RecordingQueue,
  SALESFORCE_CONNECTION,
  SERVICE_SECRET,
  TENANT,
  WORKSPACE,
  actorHeaders,
  approverHeaders,
  executionContext,
  type ProviderMode,
} from "./lib/chain-harness";

const ACCOUNT_REF = "001XK0042";
const IDEMPOTENCY_KEY = "idem_exec_chain_1";
const WORK_ID = "wrk_deal_4711";
const ENTITY_ID = "ent_account_88";

interface Prepared {
  plan: Record<string, any>;
  decision: Record<string, any>;
  provenance: Record<string, any>;
}

interface Chain {
  db: ChainDb;
  provider: ProviderTransport;
  queue: RecordingQueue;
  cache: RecordingKv;
  governEnv: Record<string, unknown>;
  hermesEnv: Record<string, unknown>;
  pipelineEnv: Record<string, unknown>;
  pipeline: { fetch: (request: Request) => Promise<Response> };
}

function buildChain(providerMode: ProviderMode = "apply"): Chain {
  const db = new ChainDb();
  db.seedHumanAuthority(TENANT, WORKSPACE, [ACTOR, APPROVER]);
  db.seedConnection({ ...SALESFORCE_CONNECTION });

  const provider = new ProviderTransport();
  provider.mode = providerMode;
  provider.seedRecord(ACCOUNT_REF, { Id: ACCOUNT_REF, Status: "Prospect", Rating: "Warm" });

  const governEnv = {
    DB: db,
    CONNECTIONS_DB: db,
    ENVIRONMENT: "test",
    SERVICE_SECRET,
    APPROVAL_SIGNING_SECRET,
  };
  const govern = {
    fetch: (request: Request) =>
      governRuntime.fetch(request, governEnv as never, executionContext().ctx as never),
  };

  const connectorEnv = {
    EDGE_DB: db,
    LOADER: provider.fetch,
    SERVICE_SECRET,
    ENVIRONMENT: "test",
  };
  const connector = {
    fetch: (request: Request) =>
      connectorApp.fetch(request, connectorEnv as never, executionContext().ctx as never),
  };

  const queue = new RecordingQueue();
  const cache = new RecordingKv();
  const pipelineEnv = { SERVICE_SECRET, PIPELINE_QUEUE: queue, CACHE: cache };
  // The Pipeline promotion route is a thin wrapper — service-secret gate, JSON
  // unwrap, status mapping — around the real promoteExecutionOutcome, which is
  // what this shim invokes. (Importing the whole pipeline worker would drag
  // its normalizer/spine import graph into this package's typecheck.)
  const pipeline = {
    fetch: async (request: Request) => {
      if (request.headers.get("x-service-secret") !== SERVICE_SECRET) {
        return Response.json(
          { error: "Unauthorized. Pipeline is internal-only." },
          { status: 401 }
        );
      }
      const body = (await request.json().catch(() => ({}))) as {
        envelope?: Parameters<typeof promoteExecutionOutcome>[0];
        projection_invalidation_keys?: string[];
      };
      if (!body.envelope) return Response.json({ error: "envelope required" }, { status: 400 });
      const result = await promoteExecutionOutcome(
        body.envelope,
        body.projection_invalidation_keys ?? [],
        pipelineEnv as unknown as PromotionEnv
      );
      if (result.status === "refused") {
        return Response.json(
          { promoted: false, reason: result.reason, detail: result.detail },
          { status: result.reason === "pipeline_queue_unavailable" ? 503 : 409 }
        );
      }
      return Response.json(
        {
          queued: true,
          promotion_id: result.promotionId,
          projections_invalidated: result.invalidated,
        },
        { status: 202 }
      );
    },
  };

  const hermesEnv = {
    GOVERN: govern,
    CONNECTOR: connector,
    PIPELINE: pipeline,
    SERVICE_SECRET,
    APPROVAL_SIGNING_SECRET,
    EXECUTION_META: new RecordingKv(),
  };

  return { db, provider, queue, cache, governEnv, hermesEnv, pipelineEnv, pipeline };
}

// ── Canonical intents ────────────────────────────────────────────────────────

function prepareBody(overrides: Record<string, unknown> = {}) {
  return {
    capability_id: "crm.account.update",
    input: { accountId: ACCOUNT_REF, fields: { Status: "Active", Rating: "Hot" } },
    expected_effects: [
      {
        targetId: ACCOUNT_REF,
        description: "The Salesforce account record reflects the requested field updates",
        assertions: { Status: "Active", Rating: "Hot" },
      },
    ],
    evidence: [
      {
        id: "ev_spine_1",
        kind: "spine_entity",
        uri: "spine://account/ent_account_88",
        capturedAt: "2026-09-20T00:00:00.000Z",
        summary: "Canonical account record carrying the approved field changes",
      },
    ],
    origin: "workbench",
    work_id: WORK_ID,
    entity_id: ENTITY_ID,
    entity_type: "account",
    idempotency_key: IDEMPOTENCY_KEY,
    correlation_id: "cor_exec_chain_1",
    ...overrides,
  };
}

async function prepare(
  env: Record<string, unknown>,
  body: Record<string, unknown> = {},
  headers: Record<string, string> = actorHeaders()
): Promise<{ status: number; body: Record<string, any> }> {
  const res = await governRuntime.request(
    "/v1/capability/prepare",
    { method: "POST", headers, body: JSON.stringify(prepareBody(body)) },
    env as never
  );
  return { status: res.status, body: (await res.json()) as Record<string, any> };
}

async function approve(
  env: Record<string, unknown>,
  prepared: Prepared
): Promise<{ status: number; token?: string }> {
  const res = await governRuntime.request(
    "/v1/approvals",
    {
      method: "POST",
      headers: approverHeaders(),
      body: JSON.stringify({
        governance_decision_id: prepared.decision.id,
        execution_plan_id: prepared.plan.id,
      }),
    },
    env as never
  );
  const body = (await res.json()) as { approval_token?: string };
  return { status: res.status, token: body.approval_token };
}

async function execute(
  env: Record<string, unknown>,
  prepared: Prepared,
  approvalToken?: string
): Promise<{ status: number; body: Record<string, any> }> {
  const { ctx, settled } = executionContext();
  const plan = prepared.plan;
  const res = await hermesApp.fetch(
    new Request("http://hermes.internal/execute", {
      method: "POST",
      headers: { "content-type": "application/json", "x-tenant-id": TENANT },
      body: JSON.stringify({
        execution_plan_id: plan.id,
        tenant_id: TENANT,
        workspace_id: WORKSPACE,
        actor_id: ACTOR,
        governance_decision_id: prepared.decision.id,
        ...(approvalToken ? { approval_token: approvalToken } : {}),
        capability_id: plan.capabilityId,
        tool_capability_id: plan.toolCapabilityId,
        connection_id: plan.connectionId,
        idempotency_key: plan.idempotencyKey,
        normalized_input: plan.normalizedInput,
      }),
    }),
    env as never,
    ctx as never
  );
  await settled();
  return { status: res.status, body: (await res.json()) as Record<string, any> };
}

// ── The done-chain ───────────────────────────────────────────────────────────

describe("EXEC-CHAIN-01: crm.account.update completes the governed loop", () => {
  it("runs intent → authority → dispatch → observe → reconcile → promote → invalidate", async () => {
    const chain = buildChain();

    // 1. Workbench intent → Govern prepare: capability + connection resolved,
    //    immutable plan minted, policy evaluated.
    const prepared = await prepare(chain.governEnv);
    expect(prepared.status).toBe(201);
    expect(prepared.body.success).toBe(true);
    expect(prepared.body.provenance.tool_capability).toBe("salesforce.account.update@3");
    expect(prepared.body.provenance.provider).toBe("salesforce");
    expect(prepared.body.provenance.connection_id).toBe("con_sfdc_acme");
    expect(prepared.body.provenance.source).toBe("iw-native");
    expect(prepared.body.provenance.risk_class).toBe("medium");
    expect(prepared.body.governance_decision.decision).toBe("approval_required");
    expect(prepared.body.governance_decision.reasonCodes).toEqual(
      expect.arrayContaining([
        "risk_class_requires_approval",
        "reversibility_compensatable_requires_approval",
      ])
    );
    expect(prepared.body.execution_plan.planHash).toMatch(/^[0-9a-f]{64}$/);
    expect(chain.provider.dispatches).toHaveLength(0); // nothing executed yet

    // 2. Human approval → single-use token.
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    expect(approval.status).toBe(201);
    expect(approval.token).toBeTruthy();

    // 3. Hermes executes only the authorized command. Authority is verified
    //    against Govern over the service binding; dispatch crosses Connector
    //    into the provider transport; observe reads provider reality back.
    const executed = await execute(
      chain.hermesEnv,
      {
        plan: prepared.body.execution_plan,
        decision: prepared.body.governance_decision,
        provenance: prepared.body.provenance,
      },
      approval.token
    );
    expect(executed.status).toBe(200);
    expect(executed.body.state).toBe("healthy");
    expect(executed.body.complete).toBe(true);
    expect(executed.body.reconciliation.state).toBe("reconciled");
    expect(executed.body.reconciliation.matches).toHaveLength(1);
    expect(executed.body.reconciliation.matches[0].matched).toBe(true);
    expect(executed.body.promotable).toBe(true);
    expect(executed.body.evidence_chain).toMatchObject({
      executionPlanId: prepared.body.execution_plan.id,
      governanceDecisionId: prepared.body.governance_decision.id,
      capabilityId: "crm.account.update",
      toolCapabilityId: "salesforce.account.update@3",
      connectionId: "con_sfdc_acme",
      tenantId: TENANT,
      workspaceId: WORKSPACE,
      actorId: ACTOR,
      workId: WORK_ID,
      entityId: ENTITY_ID,
    });

    // 4. The provider was contacted exactly once, with the plan's own
    //    operation, input and idempotency key — nothing caller-widened.
    expect(chain.provider.dispatches).toHaveLength(1);
    const dispatch = chain.provider.dispatches[0];
    expect(dispatch.connectionId).toBe("con_sfdc_acme");
    expect(dispatch.operation).toBe("sobjects.Account.patch");
    expect(dispatch.idempotencyKey).toBe(IDEMPOTENCY_KEY);
    expect(dispatch.executionPlanId).toBe(prepared.body.execution_plan.id);
    expect(dispatch.input).toEqual(prepared.body.execution_plan.normalizedInput);

    // 5. Provider reality actually changed — the read-back, not the ack,
    //    is what reconciled.
    expect(chain.provider.records.get(ACCOUNT_REF)).toMatchObject({
      Status: "Active",
      Rating: "Hot",
    });

    // 6. Reconciliation was recorded back to Govern as authority evidence.
    expect(chain.db.tables.execution_reconciliations).toHaveLength(1);
    expect(chain.db.tables.execution_reconciliations[0].result_json).toContain("reconciled");

    // 7. Promotion reached the Pipeline queue carrying the full continuity
    //    chain — including the work and entity anchors from the intent.
    expect(chain.queue.messages).toHaveLength(1);
    const message = chain.queue.messages[0] as any;
    expect(message.stage).toBe("normalize");
    expect(message.source).toBe("hermes");
    expect(message.source_type).toBe("execution_outcome");
    expect(message.payload.plan_hash).toBe(prepared.body.execution_plan.planHash);
    expect(message.payload.reconciliation_state).toBe("reconciled");
    expect(message.payload.chain.capabilityId).toBe("crm.account.update");
    expect(message.payload.chain.toolCapabilityId).toBe("salesforce.account.update@3");
    expect(message.payload.chain.connectionId).toBe("con_sfdc_acme");
    expect(message.payload.chain.workId).toBe(WORK_ID);
    expect(message.payload.chain.entityId).toBe(ENTITY_ID);
    expect(message.payload.observed_effects).toHaveLength(1);

    // 8. Every projection key the outcome touches was invalidated — including
    //    the work- and entity-scoped projections, which only exist because the
    //    plan carries the intent's continuity anchors.
    expect(chain.cache.deleted).toEqual(
      expect.arrayContaining([
        `projection:${TENANT}:${WORKSPACE}`,
        `projection:${TENANT}:capability:crm.account.update`,
        `projection:${TENANT}:work:${WORK_ID}`,
        `projection:${TENANT}:entity:${ENTITY_ID}`,
      ])
    );
  });
});

// ── Fail-closed gates ────────────────────────────────────────────────────────

describe("EXEC-CHAIN-02: authority gates refuse before the provider is touched", () => {
  it("denies execution without an approval token", async () => {
    const chain = buildChain();
    const prepared = await prepare(chain.governEnv);
    expect(prepared.body.governance_decision.decision).toBe("approval_required");

    const executed = await execute(chain.hermesEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    expect(executed.status).toBe(403);
    expect(executed.body.error.code).toBe("approval_token_required");
    expect(chain.provider.dispatches).toHaveLength(0);
    expect(chain.queue.messages).toHaveLength(0);
  });

  it("refuses an unknown execution plan", async () => {
    const chain = buildChain();
    const forged = {
      plan: {
        id: "xpl_forged",
        capabilityId: "crm.account.update",
        toolCapabilityId: "salesforce.account.update@3",
        connectionId: "con_sfdc_acme",
        idempotencyKey: "idem_forged",
        normalizedInput: { accountId: ACCOUNT_REF, fields: {} },
      },
      decision: { id: "dec_forged" },
      provenance: {},
    };
    const executed = await execute(chain.hermesEnv, forged, "fake-token");
    expect(executed.status).toBe(404);
    expect(executed.body.error.code).toBe("plan_not_found");
    expect(chain.provider.dispatches).toHaveLength(0);
  });

  it("rejects a replayed approval token", async () => {
    const chain = buildChain();
    const prepared = await prepare(chain.governEnv);
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    const args = {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    };

    const first = await execute(chain.hermesEnv, args, approval.token);
    expect(first.status).toBe(200);
    expect(chain.provider.dispatches).toHaveLength(1);

    const second = await execute(chain.hermesEnv, args, approval.token);
    expect(second.status).toBe(403);
    expect(second.body.error.code).toBe("approval_token_rejected");
    expect(chain.provider.dispatches).toHaveLength(1);
  });

  it("rejects a second plan reusing an already-claimed idempotency key", async () => {
    const chain = buildChain();

    const first = await prepare(chain.governEnv);
    const firstApproval = await approve(chain.governEnv, {
      plan: first.body.execution_plan,
      decision: first.body.governance_decision,
      provenance: first.body.provenance,
    });
    const firstRun = await execute(
      chain.hermesEnv,
      {
        plan: first.body.execution_plan,
        decision: first.body.governance_decision,
        provenance: first.body.provenance,
      },
      firstApproval.token
    );
    expect(firstRun.status).toBe(200);

    // A different plan + decision carrying the same idempotency key must not
    // dispatch again — the key is claimed at the authority boundary.
    const second = await prepare(chain.governEnv, { correlation_id: "cor_exec_chain_2" });
    const secondApproval = await approve(chain.governEnv, {
      plan: second.body.execution_plan,
      decision: second.body.governance_decision,
      provenance: second.body.provenance,
    });
    const secondRun = await execute(
      chain.hermesEnv,
      {
        plan: second.body.execution_plan,
        decision: second.body.governance_decision,
        provenance: second.body.provenance,
      },
      secondApproval.token
    );
    expect(secondRun.status).toBe(409);
    expect(secondRun.body.error.code).toBe("duplicate_execution");
    expect(chain.provider.dispatches).toHaveLength(1);
  });
});

describe("EXEC-CHAIN-03: provider reality, not acknowledgement, gates completion", () => {
  it("fails closed when the provider acknowledges but nothing changed", async () => {
    const chain = buildChain("acknowledge_only");
    const prepared = await prepare(chain.governEnv);
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    const executed = await execute(
      chain.hermesEnv,
      {
        plan: prepared.body.execution_plan,
        decision: prepared.body.governance_decision,
        provenance: prepared.body.provenance,
      },
      approval.token
    );

    // Dispatch happened; observation read back an unchanged record; the
    // outcome is a failed reconciliation, never a completed execution.
    expect(chain.provider.dispatches).toHaveLength(1);
    expect(executed.status).toBe(502);
    expect(executed.body.state).toBe("failed");
    expect(executed.body.complete).toBe(false);
    expect(executed.body.reconciliation.state).toBe("reconciliation_failed");
    expect(executed.body.promotable).toBe(false);
    expect(chain.queue.messages).toHaveLength(0);
  });

  it("does not promote when the provider rejects the operation", async () => {
    const chain = buildChain("reject");
    const prepared = await prepare(chain.governEnv);
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    const executed = await execute(
      chain.hermesEnv,
      {
        plan: prepared.body.execution_plan,
        decision: prepared.body.governance_decision,
        provenance: prepared.body.provenance,
      },
      approval.token
    );

    expect(executed.status).toBe(502);
    expect(executed.body.complete).toBe(false);
    expect(executed.body.reconciliation.state).toBe("reconciliation_failed");
    expect(executed.body.provider_error.code).toBe("provider_validation_failed");
    expect(chain.queue.messages).toHaveLength(0);
  });

  it("fails closed when no provider transport is bound", async () => {
    const chain = buildChain();
    // Rebuild the connector without the LOADER binding: the provider seam is
    // absent, so dispatch must refuse rather than fabricate an acknowledgement.
    const connectorEnv = {
      EDGE_DB: chain.db,
      SERVICE_SECRET,
      ENVIRONMENT: "test",
    };
    (chain.hermesEnv as any).CONNECTOR = {
      fetch: (request: Request) =>
        connectorApp.fetch(request, connectorEnv as never, executionContext().ctx as never),
    };

    const prepared = await prepare(chain.governEnv);
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    const executed = await execute(
      chain.hermesEnv,
      {
        plan: prepared.body.execution_plan,
        decision: prepared.body.governance_decision,
        provenance: prepared.body.provenance,
      },
      approval.token
    );

    expect(executed.status).toBe(502);
    expect(executed.body.provider_error.code).toBe("provider_transport_unavailable");
    expect(executed.body.promotable).toBe(false);
    expect(chain.queue.messages).toHaveLength(0);
  });
});

describe("EXEC-CHAIN-04: tenant scope and origin discipline hold end-to-end", () => {
  it("cannot resolve a connection that belongs to another tenant", async () => {
    const chain = buildChain();
    chain.db.seedConnection({
      ...SALESFORCE_CONNECTION,
      id: "con_sfdc_globex",
      tenant_id: "ten_globex",
      workspace_id: "wsp_globex",
    });

    const prepared = await prepare(chain.governEnv, {
      connection_id: "con_sfdc_globex",
    });
    // Resolution scopes connection listing to (ten_acme, wsp_revenue): the
    // pinned foreign connection is never discovered, so the prepare fails.
    expect(prepared.status).toBe(409);
    expect(prepared.body.success).toBe(false);
    expect(chain.provider.dispatches).toHaveLength(0);
  });

  it("requires explicit current delegation for a Twin-originated intent even after approval", async () => {
    const chain = buildChain();
    const prepared = await prepare(
      chain.governEnv,
      { origin: "twin" },
      actorHeaders({ "x-actor-type": "twin", "x-actor-id": "act_twin" })
    );
    expect(prepared.status).toBe(201);
    expect(prepared.body.governance_decision.reasonCodes).toContain(
      "non_human_actor_requires_human_approval"
    );

    // A twin cannot self-approve: the approval endpoint is exercised by the
    // manager actor, but that approval does not supply a current delegation.
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    expect(approval.status).toBe(201);

    const plan = prepared.body.execution_plan;
    const { ctx, settled } = executionContext();
    const res = await hermesApp.fetch(
      new Request("http://hermes.internal/execute", {
        method: "POST",
        headers: { "content-type": "application/json", "x-tenant-id": TENANT },
        body: JSON.stringify({
          execution_plan_id: plan.id,
          tenant_id: TENANT,
          workspace_id: WORKSPACE,
          actor_id: "act_twin",
          governance_decision_id: prepared.body.governance_decision.id,
          approval_token: approval.token,
          capability_id: plan.capabilityId,
          tool_capability_id: plan.toolCapabilityId,
          connection_id: plan.connectionId,
          idempotency_key: plan.idempotencyKey,
          normalized_input: plan.normalizedInput,
        }),
      }),
      chain.hermesEnv as never,
      ctx as never
    );
    await settled();
    const body = (await res.json()) as Record<string, any>;
    expect(res.status).toBe(403);
    expect(body.error.code).toBe("execution_authority_revoked");
    expect(chain.provider.dispatches).toHaveLength(0);
    expect(chain.queue.messages).toHaveLength(0);
  });

  it("refuses a capability that is not in the canonical catalog", async () => {
    const chain = buildChain();
    const prepared = await prepare(chain.governEnv, {
      capability_id: "crm.contract.void",
    });
    expect(prepared.status).toBe(409);
    expect(prepared.body.success).toBe(false);
    expect(chain.provider.dispatches).toHaveLength(0);
  });
});

describe("EXEC-CHAIN-05: the promotion gate refuses unearned envelopes", () => {
  it("rejects a forged envelope with an incomplete continuity chain", async () => {
    const chain = buildChain();
    const res = await chain.pipeline.fetch(
      new Request("https://pipeline/v1/promotion/execution-outcome", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-service-secret": SERVICE_SECRET,
          "x-tenant-id": TENANT,
        },
        body: JSON.stringify({
          envelope: {
            kind: "execution_outcome",
            planHash: "0".repeat(64),
            promotable: true,
            reconciliationState: "reconciled",
            chain: { tenantId: TENANT, workspaceId: WORKSPACE },
          },
          projection_invalidation_keys: [],
        }),
      })
    );
    expect(res.status).toBe(409);
    const body = (await res.json()) as { reason?: string };
    expect(body.reason).toBe("incomplete_evidence_chain");
    expect(chain.queue.messages).toHaveLength(0);
  });

  it("rejects an envelope that never reconciled", async () => {
    const chain = buildChain();
    const res = await chain.pipeline.fetch(
      new Request("https://pipeline/v1/promotion/execution-outcome", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-service-secret": SERVICE_SECRET,
          "x-tenant-id": TENANT,
        },
        body: JSON.stringify({
          envelope: {
            kind: "execution_outcome",
            planHash: "0".repeat(64),
            promotable: false,
            reconciliationState: "reconciliation_failed",
            chain: {
              correlationId: "cor_x",
              tenantId: TENANT,
              workspaceId: WORKSPACE,
              actorId: ACTOR,
              capabilityId: "crm.account.update",
              toolCapabilityId: "salesforce.account.update@3",
              connectionId: "con_sfdc_acme",
              executionPlanId: "xpl_x",
              governanceDecisionId: "dec_x",
              executionId: "exe_x",
              reconciliationId: "rec_x",
            },
          },
          projection_invalidation_keys: [],
        }),
      })
    );
    expect(res.status).toBe(409);
    const body = (await res.json()) as { reason?: string };
    expect(body.reason).toBe("not_reconciled");
    expect(chain.queue.messages).toHaveLength(0);
  });

  it("rejects the promotion endpoint without the service secret", async () => {
    const chain = buildChain();
    const res = await chain.pipeline.fetch(
      new Request("https://pipeline/v1/promotion/execution-outcome", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ envelope: { promotable: true }, projection_invalidation_keys: [] }),
      })
    );
    expect(res.status).toBe(401);
  });
});

describe("EXEC-CHAIN-06: promotion normalizer gate accepts the governed loop envelope", () => {
  function quarantineDb(captured: { reason?: string; detail?: string }[]) {
    return {
      prepare(_sql: string) {
        let params: unknown[] = [];
        const api = {
          bind(...args: unknown[]) {
            params = args;
            return api;
          },
          async run() {
            captured.push({
              reason: String(params[6] ?? ""),
              detail: String(params[7] ?? ""),
            });
            return { success: true, meta: {} };
          },
          async first() {
            return null;
          },
          async all() {
            return { results: [], success: true, meta: {} };
          },
        };
        return api;
      },
    } as unknown as D1Database;
  }

  it("does not quarantine EXEC-CHAIN-01 promotion as promotion_envelope_invalid", async () => {
    const chain = buildChain();
    const prepared = await prepare(chain.governEnv);
    const approval = await approve(chain.governEnv, {
      plan: prepared.body.execution_plan,
      decision: prepared.body.governance_decision,
      provenance: prepared.body.provenance,
    });
    const executed = await execute(
      chain.hermesEnv,
      {
        plan: prepared.body.execution_plan,
        decision: prepared.body.governance_decision,
        provenance: prepared.body.provenance,
      },
      approval.token
    );
    expect(executed.status).toBe(200);
    expect(chain.queue.messages).toHaveLength(1);

    const promotionMessage = chain.queue.messages[0];
    const quarantineWrites: { reason?: string; detail?: string }[] = [];
    await handleExecutionOutcome(promotionMessage as never, {
      D1: quarantineDb(quarantineWrites),
    } as never);

    expect(quarantineWrites).toHaveLength(1);
    expect(quarantineWrites[0].reason).toBe("sectorize_write_failed");
    expect(quarantineWrites[0].detail).toContain("neon_unavailable");
    expect(quarantineWrites[0].reason).not.toBe("promotion_envelope_invalid");
  });
});
