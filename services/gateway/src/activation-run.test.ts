import { describe, expect, it } from "vitest";
import {
  ACTIVATION_STEP_IDS,
  handleActivationRunRequest,
  type ActivationRunDeps,
  type ActivationRunScope,
  type DiscoveredSource,
} from "./activation-run";

// ---------------------------------------------------------------------------
// In-memory D1 double — dispatches on the statements this module issues.
// ---------------------------------------------------------------------------

interface FakeState {
  runs: Record<string, unknown>[];
  steps: Record<string, unknown>[];
  evidence: Record<string, unknown>[];
  bindings: Record<string, unknown>[];
  activations: Record<string, unknown>[];
}

function fakeDb(state: FakeState) {
  return {
    prepare(sql: string) {
      const normalized = sql.replace(/\s+/g, " ").trim();
      let args: unknown[] = [];
      const stmt = {
        bind(...values: unknown[]) {
          args = values;
          return stmt;
        },
        async first<T>() {
          if (normalized.startsWith("SELECT * FROM platform_activation_runs WHERE run_id")) {
            const [runId, tenantId] = args;
            return (state.runs.find((r) => r.run_id === runId && r.tenant_id === tenantId) ??
              null) as T | null;
          }
          if (normalized.includes("FROM workspace_activations")) {
            const [tenantId, workspaceId] = args;
            const rows = state.activations
              .filter((r) => r.tenant_id === tenantId && r.workspace_id === workspaceId)
              .sort((a, b) => Number(b.version) - Number(a.version));
            return (rows[0] ?? null) as T | null;
          }
          return null;
        },
        async all<T>() {
          if (normalized.startsWith("SELECT * FROM platform_activation_runs WHERE tenant_id")) {
            const [tenantId, limit] = args;
            const rows = state.runs
              .filter((r) => r.tenant_id === tenantId)
              .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
              .slice(0, Number(limit));
            return { results: rows as T[] };
          }
          if (normalized.startsWith("SELECT * FROM platform_activation_steps")) {
            const [runId, tenantId] = args;
            return {
              results: state.steps
                .filter((s) => s.run_id === runId && s.tenant_id === tenantId)
                .sort((a, b) => Number(a.ordinal) - Number(b.ordinal)) as T[],
            };
          }
          if (normalized.startsWith("SELECT * FROM platform_activation_evidence")) {
            const [runId, tenantId] = args;
            return {
              results: state.evidence.filter(
                (e) => e.run_id === runId && e.tenant_id === tenantId
              ) as T[],
            };
          }
          return { results: [] as T[] };
        },
        async run() {
          if (normalized.startsWith("INSERT INTO platform_activation_runs")) {
            const [
              run_id,
              tenant_id,
              workspace_id,
              actor_id,
              source_kind,
              source_ref,
              status,
              current_step,
              plan_hash,
              config_version,
              failure_code,
              failure_message,
              created_at,
              updated_at,
              completed_at,
            ] = args;
            state.runs.push({
              run_id,
              tenant_id,
              workspace_id,
              actor_id,
              source_kind,
              source_ref,
              status,
              current_step,
              plan_hash,
              config_version,
              failure_code,
              failure_message,
              created_at,
              updated_at,
              completed_at,
            });
          } else if (normalized.startsWith("INSERT INTO platform_activation_steps")) {
            const [run_id, tenant_id, step_id, ordinal] = args;
            state.steps.push({
              run_id,
              tenant_id,
              step_id,
              ordinal,
              status: "pending",
              attempt: 0,
              detail: null,
              failure_code: null,
              failure_message: null,
              started_at: null,
              finished_at: null,
            });
          } else if (normalized.startsWith("INSERT INTO platform_activation_evidence")) {
            const [evidence_id, run_id, tenant_id, step_id, kind, source, digest, payload_json, recorded_at] =
              args;
            state.evidence.push({
              evidence_id,
              run_id,
              tenant_id,
              step_id,
              kind,
              source,
              digest,
              payload_json,
              recorded_at,
            });
          } else if (normalized.startsWith("INSERT OR REPLACE INTO spine_activation_bindings")) {
            const [run_id, tenant_id, connector_binding_id, spine_connection_id, credential_ref, created_at] =
              args;
            state.bindings.push({
              run_id,
              tenant_id,
              connector_binding_id,
              spine_connection_id,
              credential_ref,
              created_at,
            });
          } else if (normalized.startsWith("INSERT INTO workspace_activations")) {
            const [workspace_id, version, tenant_id, actor_id, config_json, content_hash, created_at] =
              args;
            state.activations.push({
              workspace_id,
              version,
              tenant_id,
              actor_id,
              config_json,
              content_hash,
              created_at,
            });
          } else if (normalized.startsWith("UPDATE platform_activation_steps")) {
            const [
              status,
              attempt,
              detail,
              failure_code,
              failure_message,
              started_at,
              finished_at,
              run_id,
              tenant_id,
              step_id,
            ] = args;
            const row = state.steps.find(
              (s) => s.run_id === run_id && s.tenant_id === tenant_id && s.step_id === step_id
            );
            if (row) {
              Object.assign(row, {
                status,
                attempt,
                detail,
                failure_code,
                failure_message,
                started_at: started_at ?? row.started_at,
                finished_at,
              });
            }
          } else if (normalized.startsWith("UPDATE platform_activation_runs")) {
            const [
              status,
              current_step,
              plan_hash,
              config_version,
              failure_code,
              failure_message,
              completed_at,
              updated_at,
              run_id,
              tenant_id,
            ] = args;
            const row = state.runs.find((r) => r.run_id === run_id && r.tenant_id === tenant_id);
            if (row) {
              Object.assign(row, {
                status,
                current_step,
                plan_hash: plan_hash ?? row.plan_hash,
                config_version: config_version ?? row.config_version,
                failure_code,
                failure_message,
                completed_at,
                updated_at,
              });
            }
          }
          return { meta: { changes: 1 } };
        },
      };
      return stmt;
    },
  };
}

// ---------------------------------------------------------------------------
// Harness
// ---------------------------------------------------------------------------

const VALID_CONFIG = {
  governancePosture: "standard",
  projectionDepth: "standard",
  agents: ["spine-twin", "governed-executor"],
  memory: {
    personalMemory: true,
    workingMemoryRetentionDays: 7,
    organizationalPromotion: { mode: "review_required", approver: "reviewer" },
  },
};

const SOURCE: DiscoveredSource = {
  id: "salesforce",
  name: "Salesforce",
  kind: "provider",
  via: "connected_ecosystem",
  status: "available",
};

function harness(overrides: Partial<ActivationRunDeps> = {}) {
  const state: FakeState = { runs: [], steps: [], evidence: [], bindings: [], activations: [] };
  const db = fakeDb(state);
  let counter = 0;
  const deps: ActivationRunDeps = {
    db: db as unknown as D1Database,
    resolveWorkspaceId: async () => "wks_primary",
    loadWorkRole: async () => "founder",
    discoverSources: async () => [SOURCE],
    // Genuine readback: reads what the configuration step actually wrote.
    readPersistedActivation: async (tenantId, workspaceId) => {
      const rows = state.activations
        .filter((r) => r.tenant_id === tenantId && r.workspace_id === workspaceId)
        .sort((a, b) => Number(b.version) - Number(a.version));
      const latest = rows[0];
      return latest
        ? { version: Number(latest.version), contentHash: String(latest.content_hash) }
        : null;
    },
    invalidateProjections: async () => ({ ok: true, keys: ["tenant:wks_primary"] }),
    now: () => "2026-11-05T00:00:00.000Z",
    newId: () => `id-${++counter}`,
    ...overrides,
  };
  return { state, deps };
}

const OWNER: ActivationRunScope = {
  tenantId: "tenant-a",
  actorId: "user-1",
  membershipRole: "owner",
};

function call(
  deps: ActivationRunDeps,
  scope: ActivationRunScope,
  path: string,
  init?: { method?: string; body?: unknown }
): Promise<Response> {
  return handleActivationRunRequest(
    new Request(`https://gateway.test${path}`, {
      method: init?.method ?? "GET",
      ...(init?.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      headers: { "Content-Type": "application/json" },
    }),
    scope,
    deps,
    "https://activation.test"
  );
}

async function startRun(deps: ActivationRunDeps, scope: ActivationRunScope = OWNER) {
  const res = await call(deps, scope, "/api/v1/activation/runs", {
    method: "POST",
    body: { sourceKind: "connector", sourceRef: "salesforce" },
  });
  const body = (await res.json()) as { run: { runId: string } };
  return { res, runId: body.run.runId };
}

async function step(
  deps: ActivationRunDeps,
  runId: string,
  stepId: string,
  body: unknown = {},
  scope: ActivationRunScope = OWNER
) {
  const res = await call(deps, scope, `/api/v1/activation/runs/${runId}/steps/${stepId}`, {
    method: "POST",
    body,
  });
  return { res, body: (await res.json()) as Record<string, any> };
}

/** Walk discovery → configuration, stopping before binding. */
async function advanceToConfiguration(deps: ActivationRunDeps, runId: string) {
  await step(deps, runId, "discovery");
  await step(deps, runId, "consent", { sourceId: "salesforce", grantedScopes: ["read"] });
  return step(deps, runId, "configuration", { config: VALID_CONFIG });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("activation run — configuration is not activation", () => {
  it("saving configuration leaves the run in progress, never ready", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    const { res, body } = await advanceToConfiguration(deps, runId);

    expect(res.status).toBe(200);
    expect(body.run.status).toBe("in_progress");
    expect(body.run.currentStep).toBe("binding");
    expect(body.run.configVersion).toBe(1);
    expect(body.run.planHash).toMatch(/^[0-9a-f]{64}$/);

    const configuration = body.run.steps.find((s: any) => s.stepId === "configuration");
    expect(configuration.status).toBe("succeeded");
    expect(configuration.evidence[0].kind).toBe("configuration");
    expect(configuration.evidence[0].payload.version).toBe(1);
  });

  it("reuses the version when the same configuration is saved again", async () => {
    const { deps, state } = harness();
    const { runId } = await startRun(deps);
    await advanceToConfiguration(deps, runId);
    expect(state.activations).toHaveLength(1);

    const second = await startRun(deps);
    await advanceToConfiguration(deps, second.runId);
    expect(state.activations).toHaveLength(1);
  });
});

describe("activation run — failure is resumable from the exact failed step", () => {
  it("keeps current_step on the failed step and resumes there", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    await step(deps, runId, "discovery");
    await step(deps, runId, "consent", { sourceId: "salesforce", grantedScopes: ["read"] });

    const failedStep = await step(deps, runId, "configuration", {
      config: { ...VALID_CONFIG, governancePosture: "none" },
    });
    expect(failedStep.res.status).toBe(409);
    expect(failedStep.body.run.status).toBe("failed");
    expect(failedStep.body.run.currentStep).toBe("configuration");
    expect(failedStep.body.run.failure.code).toBe("configuration_invalid");
    expect(failedStep.body.run.nextAction).toMatchObject({
      kind: "retry",
      stepId: "configuration",
    });

    const resumed = await call(deps, OWNER, `/api/v1/activation/runs/${runId}/resume`, {
      method: "POST",
    });
    const resumedBody = (await resumed.json()) as Record<string, any>;
    expect(resumed.status).toBe(200);
    expect(resumedBody.run.status).toBe("in_progress");
    expect(resumedBody.run.currentStep).toBe("configuration");
    expect(resumedBody.run.failure).toBeNull();

    const retried = await step(deps, runId, "configuration", { config: VALID_CONFIG });
    expect(retried.res.status).toBe(200);
    expect(retried.body.run.currentStep).toBe("binding");
  });

  it("rejects a step executed out of order", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    const { res, body } = await step(deps, runId, "binding", {
      connectorBindingId: "cb_1",
      spineConnectionId: "sc_1",
    });
    expect(res.status).toBe(409);
    expect(body.error).toBe("activation_step_out_of_order");
    expect(body.expected).toBe("discovery");
  });
});

describe("activation run — honest partial states", () => {
  it("awaits input when discovery finds no authorized source", async () => {
    const { deps } = harness({ discoverSources: async () => [] });
    const { runId } = await startRun(deps);
    const { res, body } = await step(deps, runId, "discovery");
    expect(res.status).toBe(409);
    expect(body.run.status).toBe("awaiting_input");
    expect(body.run.currentStep).toBe("discovery");
    expect(body.run.failure).toBeNull();
    expect(body.run.steps[0].detail).toContain("No connection is authorized");
  });

  it("blocks instead of claiming success when projection invalidation is unavailable", async () => {
    const { deps } = harness({
      invalidateProjections: async () => ({ ok: false, reason: "CONTEXT_FETCH_UNAVAILABLE" }),
    });
    const { runId } = await startRun(deps);
    await advanceToConfiguration(deps, runId);
    await step(deps, runId, "binding", { connectorBindingId: "cb_1", spineConnectionId: "sc_1" });
    await step(deps, runId, "hydration", { hydrationRef: "hyd_1" });

    const { res, body } = await step(deps, runId, "projection");
    expect(res.status).toBe(409);
    expect(body.run.status).toBe("blocked");
    expect(body.run.failure.code).toBe("projection_invalidation_unavailable");
    expect(body.run.steps.find((s: any) => s.stepId === "projection").evidence[0].payload).toEqual({
      ok: false,
      reason: "CONTEXT_FETCH_UNAVAILABLE",
    });
  });

  it("awaits the hydration reference rather than inventing one", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    await advanceToConfiguration(deps, runId);
    await step(deps, runId, "binding", { connectorBindingId: "cb_1", spineConnectionId: "sc_1" });
    const { body } = await step(deps, runId, "hydration", {});
    expect(body.run.status).toBe("awaiting_input");
    expect(body.run.currentStep).toBe("hydration");
  });
});

describe("activation run — verification is the only path to ready", () => {
  async function runToVerification(deps: ActivationRunDeps, runId: string) {
    await advanceToConfiguration(deps, runId);
    await step(deps, runId, "binding", { connectorBindingId: "cb_1", spineConnectionId: "sc_1" });
    await step(deps, runId, "hydration", { hydrationRef: "hyd_1" });
    await step(deps, runId, "projection");
  }

  it("reaches ready only after readback matches the plan", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    await runToVerification(deps, runId);

    const { res, body } = await step(deps, runId, "verification");
    expect(res.status).toBe(200);
    expect(body.run.status).toBe("ready");
    expect(body.run.completedAt).toBe("2026-11-05T00:00:00.000Z");
    expect(body.run.nextAction).toEqual({
      kind: "none",
      stepId: null,
      label: "Activation verified",
    });

    const verification = body.run.steps.find((s: any) => s.stepId === "verification");
    expect(verification.evidence[0].kind).toBe("readback");
    expect(verification.evidence[0].payload.matchesPlan).toBe(true);
  });

  it("fails the run when readback does not match the plan", async () => {
    const { deps } = harness({
      readPersistedActivation: async () => ({ version: 1, contentHash: "f".repeat(64) }),
    });
    const { runId } = await startRun(deps);
    await runToVerification(deps, runId);

    const { res, body } = await step(deps, runId, "verification");
    expect(res.status).toBe(409);
    expect(body.run.status).toBe("failed");
    expect(body.run.failure.code).toBe("verification_mismatch");
    expect(body.run.currentStep).toBe("verification");
  });

  it("fails when no persisted record exists at all", async () => {
    const { deps } = harness({ readPersistedActivation: async () => null });
    const { runId } = await startRun(deps);
    await runToVerification(deps, runId);
    const { body } = await step(deps, runId, "verification");
    expect(body.run.failure.code).toBe("verification_record_missing");
  });
});

describe("activation run — tenant isolation", () => {
  it("a second tenant cannot read the first tenant's run", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);

    const otherTenant: ActivationRunScope = {
      tenantId: "tenant-b",
      actorId: "user-2",
      membershipRole: "owner",
    };
    const res = await call(deps, otherTenant, `/api/v1/activation/runs/${runId}`);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "activation_run_not_found" });
  });

  it("a second tenant's run list is empty", async () => {
    const { deps } = harness();
    await startRun(deps);
    const res = await call(
      deps,
      { tenantId: "tenant-b", actorId: "user-2", membershipRole: "owner" },
      "/api/v1/activation/runs"
    );
    expect(((await res.json()) as { runs: unknown[] }).runs).toEqual([]);
  });

  it("a second tenant cannot execute a step on the first tenant's run", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    const res = await call(
      deps,
      { tenantId: "tenant-b", actorId: "user-2", membershipRole: "owner" },
      `/api/v1/activation/runs/${runId}/steps/discovery`,
      { method: "POST", body: {} }
    );
    expect(res.status).toBe(404);
  });
});

describe("activation run — authorization", () => {
  it("a member may read but not start a run", async () => {
    const { deps } = harness();
    const member: ActivationRunScope = {
      tenantId: "tenant-a",
      actorId: "user-3",
      membershipRole: "member",
    };
    const start = await call(deps, member, "/api/v1/activation/runs", {
      method: "POST",
      body: { sourceKind: "connector", sourceRef: "salesforce" },
    });
    expect(start.status).toBe(403);

    const list = await call(deps, member, "/api/v1/activation/runs");
    expect(list.status).toBe(200);
  });

  it("a caller with no membership is refused", async () => {
    const { deps } = harness();
    const res = await call(
      deps,
      { tenantId: "tenant-a", actorId: "user-4", membershipRole: null },
      "/api/v1/activation/runs"
    );
    expect(res.status).toBe(403);
  });

  it("a caller with no tenant is refused", async () => {
    const { deps } = harness();
    const res = await call(
      deps,
      { tenantId: null, actorId: "user-5", membershipRole: "owner" },
      "/api/v1/activation/runs"
    );
    expect(res.status).toBe(409);
  });

  it("refuses agents the actor's work role does not authorize", async () => {
    const { deps } = harness({ loadWorkRole: async () => "sales-rep" });
    const { runId } = await startRun(deps);
    await step(deps, runId, "discovery");
    await step(deps, runId, "consent", { sourceId: "salesforce", grantedScopes: ["read"] });
    const { body } = await step(deps, runId, "configuration", {
      config: { ...VALID_CONFIG, agents: ["founder-twin"] },
    });
    expect(body.run.failure.code).toBe("configuration_agents_not_authorized");
  });
});

describe("activation run — rollback", () => {
  it("reverses completed steps in reverse order and records evidence", async () => {
    const { deps, state } = harness();
    const { runId } = await startRun(deps);
    await advanceToConfiguration(deps, runId);

    const res = await call(deps, OWNER, `/api/v1/activation/runs/${runId}/rollback`, {
      method: "POST",
    });
    const body = (await res.json()) as Record<string, any>;
    expect(res.status).toBe(200);
    expect(body.run.status).toBe("rolled_back");
    expect(body.run.completedAt).toBe("2026-11-05T00:00:00.000Z");

    // The view stays in step order; the rollback itself ran in reverse.
    const rolledBack = body.run.steps.filter((s: any) => s.status === "rolled_back");
    expect(rolledBack.map((s: any) => s.stepId)).toEqual(["discovery", "consent", "configuration"]);

    const rollbackEvidence = state.evidence.filter((e) => e.kind === "rollback");
    expect(rollbackEvidence).toHaveLength(3);
    expect(rollbackEvidence.map((e) => e.step_id)).toEqual([
      "configuration",
      "consent",
      "discovery",
    ]);
    expect(state.evidence.some((e) => e.kind === "rollback_invalidation")).toBe(true);

    // The versioned configuration is append-only: rollback supersedes intent,
    // it does not delete the record.
    expect(state.activations).toHaveLength(1);
  });

  it("refuses a second rollback", async () => {
    const { deps } = harness();
    const { runId } = await startRun(deps);
    await call(deps, OWNER, `/api/v1/activation/runs/${runId}/rollback`, { method: "POST" });
    const second = await call(deps, OWNER, `/api/v1/activation/runs/${runId}/rollback`, {
      method: "POST",
    });
    expect(second.status).toBe(409);
  });
});

describe("activation run — step model", () => {
  it("declares the seven steps in order", () => {
    expect([...ACTIVATION_STEP_IDS]).toEqual([
      "discovery",
      "consent",
      "configuration",
      "binding",
      "hydration",
      "projection",
      "verification",
    ]);
  });

  it("creates every step pending and starts on discovery", async () => {
    const { deps } = harness();
    const { res, runId } = await startRun(deps);
    expect(res.status).toBe(201);
    const detail = await call(deps, OWNER, `/api/v1/activation/runs/${runId}`);
    const body = (await detail.json()) as Record<string, any>;
    expect(body.run.steps).toHaveLength(7);
    expect(body.run.steps.every((s: any) => s.status === "pending")).toBe(true);
    expect(body.run.currentStep).toBe("discovery");
    expect(body.run.nextAction).toMatchObject({ kind: "execute", stepId: "discovery" });
  });

  it("rejects an unknown source kind", async () => {
    const { deps } = harness();
    const res = await call(deps, OWNER, "/api/v1/activation/runs", {
      method: "POST",
      body: { sourceKind: "telepathy", sourceRef: "x" },
    });
    expect(res.status).toBe(422);
  });
});
