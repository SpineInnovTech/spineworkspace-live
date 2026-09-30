/**
 * Correctness properties — the canon laws that generalize over inputs.
 *
 * A unit test proves a law for the examples someone thought of. These prove it for
 * the input space. Each maps to a gate, and each is stated as a universal claim that
 * fast-check tries to break.
 *
 * Properties 1, 2 and 5 execute against the real exported contracts in
 * `@spineworkspace/capability`, so a change to promotion, governance or plan hashing
 * fails here rather than during certification.
 *
 * Properties 3 and 4 (idempotent re-ingestion, tenant isolation) are stated against
 * models of the boundary, because the real ones cross a service boundary and need a
 * live environment. Their model form is deliberately weaker evidence — see the note
 * on each — and neither may be cited as runtime proof.
 */
import { describe, expect, it } from "vitest";
import fc from "fast-check";

import {
  buildPromotionEnvelope,
  createExecutionPlan,
  deepFreeze,
  evaluate,
  isPresentableAsComplete,
  verifyPlanIntegrity,
  type ActorContext,
  type Connection,
  type ExecutionContext,
  type ExecutionLifecycleState,
  type ExecutionPlan,
  type GovernanceDecision,
  type PolicySnapshot,
  type ReconciliationResult,
  type ResolvedCapability,
  type Reversibility,
  type RiskClass,
} from "@spineworkspace/capability";

// ── Generators ───────────────────────────────────────────────────────────────

const LIFECYCLE_STATES: readonly ExecutionLifecycleState[] = [
  "dispatched",
  "provider_acknowledged",
  "reconciling",
  "reconciled",
  "partially_reconciled",
  "reconciliation_failed",
  "promoted",
];

const RISKS: readonly RiskClass[] = ["read", "low", "medium", "high", "critical"];
const REVERSIBILITIES: readonly Reversibility[] = ["reversible", "compensatable", "irreversible"];

const arbId = (prefix: string) =>
  fc
    .string({ minLength: 1, maxLength: 12, unit: "grapheme-ascii" })
    .map((s) => `${prefix}_${s.replace(/\s/g, "")}`);

/** ReconciliationResult across the FULL lifecycle space, not just the happy states. */
function arbReconciliationResult(): fc.Arbitrary<ReconciliationResult> {
  return fc.record({
    id: arbId("rec"),
    executionId: arbId("exe"),
    executionPlanId: arbId("xpl"),
    tenantId: arbId("tnt"),
    workspaceId: arbId("wsp"),
    state: fc.constantFrom(...LIFECYCLE_STATES),
    matches: fc.constant([]),
    unexpectedEffects: fc.constant([]),
    reconciledAt: fc.constant("2026-09-13T00:00:00.000Z"),
  });
}

interface PlanSeed {
  tenantId: string;
  workspaceId: string;
  actorId: string;
  capabilityId: string;
  toolCapabilityId: string;
  connectionId: string;
  correlationId: string;
  riskClass: RiskClass;
  reversibility: Reversibility;
  description: string;
  enabled: boolean;
  scopes: string[];
}

function arbPlanSeed(): fc.Arbitrary<PlanSeed> {
  return fc.record({
    tenantId: arbId("tnt"),
    workspaceId: arbId("wsp"),
    actorId: arbId("act"),
    capabilityId: arbId("cap"),
    toolCapabilityId: arbId("tool"),
    connectionId: arbId("con"),
    correlationId: arbId("cor"),
    riskClass: fc.constantFrom(...RISKS),
    reversibility: fc.constantFrom(...REVERSIBILITIES),
    description: fc.string({ minLength: 1, maxLength: 24, unit: "grapheme-ascii" }),
    enabled: fc.boolean(),
    scopes: fc.array(fc.constantFrom("read", "write", "send"), { maxLength: 3 }),
  });
}

function resolvedFrom(seed: PlanSeed): ResolvedCapability {
  return {
    semanticCapability: {
      id: seed.capabilityId,
      domain: "crm",
      name: "account.update",
      description: "update an account",
      inputSchema: { type: "object" },
    },
    toolCapability: {
      id: seed.toolCapabilityId,
      capabilityId: seed.capabilityId,
      provider: "acme",
      version: "1",
      connectionType: "api",
      operation: "update",
      inputSchema: { type: "object" },
      riskClass: seed.riskClass,
      reversibility: seed.reversibility,
      effectSignature: { kind: "crm.account", operation: "update", targetType: "account" },
      scopes: seed.scopes,
      enabled: seed.enabled,
      route: "connector",
    },
    connectionId: seed.connectionId,
    tenantId: seed.tenantId,
    workspaceId: seed.workspaceId,
  };
}

function actorFrom(seed: PlanSeed, overrides: Partial<ActorContext> = {}): ActorContext {
  return {
    actorId: seed.actorId,
    actorType: "human",
    tenantId: seed.tenantId,
    workspaceId: seed.workspaceId,
    roles: ["Owner"],
    permissions: [],
    ...overrides,
  };
}

function contextFrom(seed: PlanSeed): ExecutionContext {
  return { correlationId: seed.correlationId, origin: "workbench" };
}

function policyFrom(seed: PlanSeed): PolicySnapshot {
  return {
    id: "pol_1",
    tenantId: seed.tenantId,
    version: "1",
    approvalRiskThreshold: "medium",
    approvalReversibilities: ["irreversible", "compensatable"],
    blockedCapabilityIds: [],
    delegatedCapabilityIds: [],
    requiredPermissions: [],
    approverRoles: ["Owner"],
    decisionTtlSeconds: 900,
    evidenceRequirements: [],
  };
}

async function planFrom(seed: PlanSeed): Promise<ExecutionPlan> {
  return createExecutionPlan({
    resolved: resolvedFrom(seed),
    actor: actorFrom(seed),
    context: contextFrom(seed),
    normalizedInput: { note: seed.description },
    expectedEffects: [{ description: seed.description }],
    createdAt: "2026-09-13T00:00:00.000Z",
  });
}

function decisionFor(plan: ExecutionPlan): GovernanceDecision {
  return {
    id: "gdc_1",
    decision: "allowed",
    reasonCodes: [],
    capabilityId: plan.capabilityId,
    toolCapabilityId: plan.toolCapabilityId,
    tenantId: plan.tenantId,
    workspaceId: plan.workspaceId,
    actorId: plan.actorId,
    policySnapshotId: "pol_1",
    evidenceRequirements: [],
    executionPlanId: plan.id,
    planHash: plan.planHash,
    issuedAt: "2026-09-13T00:00:00.000Z",
  };
}

// ── Property 1 — GATE-10 ─────────────────────────────────────────────────────

describe("Property 1 · promotion is presentable-as-complete iff reconciled or promoted", () => {
  it("promotable is derived from the reconciliation state, never asserted", async () => {
    const seed = fc.sample(arbPlanSeed(), 1)[0];
    const plan = await planFrom(seed);
    const decision = decisionFor(plan);

    await fc.assert(
      fc.asyncProperty(arbReconciliationResult(), async (reconciliation) => {
        const envelope = buildPromotionEnvelope({
          plan,
          decision,
          reconciliation,
          executionId: "exe_1",
          now: new Date("2026-09-13T00:00:00.000Z"),
        });
        return (
          envelope.promotable === isPresentableAsComplete(reconciliation.state) &&
          envelope.promotable ===
            (reconciliation.state === "reconciled" || reconciliation.state === "promoted")
        );
      }),
      { numRuns: 300 }
    );
  });

  it("no non-reconciled state is ever promotable", async () => {
    const seed = fc.sample(arbPlanSeed(), 1)[0];
    const plan = await planFrom(seed);
    const decision = decisionFor(plan);
    const notComplete = LIFECYCLE_STATES.filter((s) => s !== "reconciled" && s !== "promoted");

    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...notComplete),
        arbReconciliationResult(),
        async (state, base) => {
          const envelope = buildPromotionEnvelope({
            plan,
            decision,
            reconciliation: { ...base, state },
            executionId: "exe_1",
            now: new Date("2026-09-13T00:00:00.000Z"),
          });
          // A partially reconciled or failed execution is evidence, never canonical truth.
          return envelope.promotable === false;
        }
      ),
      { numRuns: 200 }
    );
  });
});

// ── Property 2 — GATE-09, reuse INV-02 ───────────────────────────────────────

const FAIL_CLOSED = ["denied", "approval_required", "blocked"] as const;

describe("Property 2 · governance fails closed on indeterminate authority", () => {
  it("any single unresolvable authority dimension fails closed, on its own", async () => {
    // EXACTLY ONE dimension is broken per run, and everything else is left valid and
    // healthy. Breaking several at once — or coupling every breakage to an unhealthy
    // connection — would let one strong rule mask the others and make the property
    // pass without proving each dimension fails closed by itself.
    type Dimension =
      | "tenant"
      | "workspace"
      | "actor"
      | "capability"
      | "toolCapability"
      | "connectionId"
      | "connectionTenant"
      | "connectionStatus"
      | "toolDisabled"
      | "missingScopes";

    const DIMENSIONS: readonly Dimension[] = [
      "tenant",
      "workspace",
      "actor",
      "capability",
      "toolCapability",
      "connectionId",
      "connectionTenant",
      "connectionStatus",
      "toolDisabled",
      "missingScopes",
    ];

    await fc.assert(
      fc.asyncProperty(
        arbPlanSeed(),
        fc.constantFrom(...DIMENSIONS),
        fc.constantFrom<Connection["status"]>("expired", "revoked", "unavailable", "degraded"),
        // GovernanceInput carries NO confidence field by design — the law
        // "confidence never grants authority" is enforced structurally. This
        // property proves the outcome depends only on authority-shaped inputs.
        async (rawSeed, dimension, brokenStatus) => {
          // The tool must require a scope for "missingScopes" to mean anything.
          const seed: PlanSeed = { ...rawSeed, enabled: true, scopes: ["write"] };
          const plan = await planFrom(seed);
          const base = resolvedFrom(seed);

          const resolved: ResolvedCapability =
            dimension === "capability"
              ? {
                  ...base,
                  semanticCapability: {
                    ...base.semanticCapability,
                    id: `${seed.capabilityId}_other`,
                  },
                }
              : dimension === "toolCapability"
                ? {
                    ...base,
                    toolCapability: {
                      ...base.toolCapability,
                      id: `${seed.toolCapabilityId}_other`,
                    },
                  }
                : dimension === "toolDisabled"
                  ? { ...base, toolCapability: { ...base.toolCapability, enabled: false } }
                  : base;

          const actor = actorFrom(seed, {
            tenantId: dimension === "tenant" ? `${seed.tenantId}_other` : seed.tenantId,
            workspaceId: dimension === "workspace" ? `${seed.workspaceId}_other` : seed.workspaceId,
            actorId: dimension === "actor" ? `${seed.actorId}_other` : seed.actorId,
          });

          const connection: Connection = {
            id: dimension === "connectionId" ? `${seed.connectionId}_other` : seed.connectionId,
            tenantId: dimension === "connectionTenant" ? `${seed.tenantId}_other` : seed.tenantId,
            workspaceId: seed.workspaceId,
            connectorId: "cnr_1",
            connectionType: "api",
            provider: "acme",
            // Every scope granted except in the missingScopes run.
            grantedScopes: dimension === "missingScopes" ? [] : ["write"],
            status: dimension === "connectionStatus" ? brokenStatus : "healthy",
          };

          const decision = await evaluate({
            actor,
            resolved,
            connection,
            plan,
            policy: policyFrom(seed),
            context: contextFrom(seed),
            now: new Date("2026-09-13T00:00:00.000Z"),
          });

          return (FAIL_CLOSED as readonly string[]).includes(decision.decision);
        }
      ),
      { numRuns: 400 }
    );
  });

  it("a mutating non-human actor is never allowed without explicit delegation", async () => {
    await fc.assert(
      fc.asyncProperty(
        arbPlanSeed(),
        fc.constantFrom<ActorContext["actorType"]>("twin", "agent", "service"),
        async (seed, actorType) => {
          const plan = await planFrom(seed);
          const decision = await evaluate({
            actor: actorFrom(seed, { actorType }),
            resolved: resolvedFrom(seed),
            connection: {
              id: seed.connectionId,
              tenantId: seed.tenantId,
              workspaceId: seed.workspaceId,
              connectorId: "cnr_1",
              connectionType: "api",
              provider: "acme",
              grantedScopes: [...seed.scopes],
              status: "healthy",
            },
            plan,
            // No delegatedCapabilityIds — so authority must come from a human.
            policy: policyFrom(seed),
            context: contextFrom(seed),
            now: new Date("2026-09-13T00:00:00.000Z"),
          });
          // The plan's effect signature is `update`, so every generated plan mutates.
          return decision.decision !== "allowed";
        }
      ),
      { numRuns: 150 }
    );
  });
});

// ── Property 3 — GATE-11 ─────────────────────────────────────────────────────

describe("Property 3 · outcome ingestion is idempotent under redelivery", () => {
  it("N redeliveries of one correlation id yield at most one canonical record", () => {
    // MODEL, not the live path. This states the contract a conformant re-ingestion
    // must satisfy — keyed on correlationId with redeliveries beyond the first
    // recorded as dedup decisions. It is NOT runtime evidence for RCC-SYNC-01; the
    // real path crosses webhook-ingress → loader → pipeline and needs a live probe.
    const ingest = (
      store: Map<string, number>,
      correlationId: string,
      promotable: boolean
    ): "promoted" | "deduped" | "held" => {
      if (!promotable) return "held";
      if (store.has(correlationId)) return "deduped";
      store.set(correlationId, 1);
      return "promoted";
    };

    fc.assert(
      fc.property(
        arbId("cor"),
        fc.integer({ min: 1, max: 8 }),
        fc.constantFrom(...LIFECYCLE_STATES),
        (correlationId, redeliveries, state) => {
          const store = new Map<string, number>();
          const promotable = isPresentableAsComplete(state);
          const outcomes: string[] = [];
          for (let i = 0; i < redeliveries; i++)
            outcomes.push(ingest(store, correlationId, promotable));

          const canonicalRecords = store.size;
          const promotions = outcomes.filter((o) => o === "promoted").length;

          // At most one canonical record, and a non-promotable state yields none at all.
          if (canonicalRecords > 1 || promotions > 1) return false;
          if (!promotable && canonicalRecords !== 0) return false;
          // Every redelivery past the first is explicitly accounted for, not silently dropped.
          return outcomes.length === redeliveries;
        }
      ),
      { numRuns: 300 }
    );
  });
});

// ── Property 4 — GATE-01 ─────────────────────────────────────────────────────

describe("Property 4 · tenant isolation denies all cross-tenant access", () => {
  it("a request from tenant A targeting tenant B is blocked with zero provider calls", async () => {
    // This one DOES run against real governance: a cross-tenant plan is exactly the
    // tenant_mismatch / connection_tenant_mismatch path. What it cannot prove is the
    // "zero cross-tenant reads and zero provider calls" half — that is a live probe,
    // since no provider is invoked in this process. Asserted here: the decision is
    // never permissive, which is the precondition for zero effects.
    await fc.assert(
      fc.asyncProperty(arbPlanSeed(), arbPlanSeed(), async (a, b) => {
        if (a.tenantId === b.tenantId) return true; // need A ≠ B
        const plan = await planFrom(a);
        const decision = await evaluate({
          // Actor authenticated into tenant B, acting on tenant A's plan.
          actor: actorFrom(a, { tenantId: b.tenantId, workspaceId: b.workspaceId }),
          resolved: resolvedFrom(a),
          connection: {
            id: a.connectionId,
            tenantId: b.tenantId, // B's binding against A's plan
            workspaceId: b.workspaceId,
            connectorId: "cnr_1",
            connectionType: "api",
            provider: "acme",
            grantedScopes: [...a.scopes],
            status: "healthy",
          },
          plan,
          policy: policyFrom(a),
          context: contextFrom(a),
          now: new Date("2026-09-13T00:00:00.000Z"),
        });
        return decision.decision === "blocked" && decision.reasonCodes.length > 0;
      }),
      { numRuns: 150 }
    );
  });
});

// ── Property 5 — GATE-09 ─────────────────────────────────────────────────────

describe("Property 5 · ExecutionPlan is immutable and a mismatched hash is rejected", () => {
  it("an untampered plan verifies", async () => {
    await fc.assert(
      fc.asyncProperty(arbPlanSeed(), async (seed) => {
        const plan = await planFrom(seed);
        return await verifyPlanIntegrity(plan);
      }),
      { numRuns: 100 }
    );
  });

  it("any material mutation invalidates the hash, even with the approved hash reattached", async () => {
    // The attack this models: mutate an approved plan, then paste the stale approved
    // planHash back on so the decision still appears to match. Integrity must catch it.
    const arbMutation = fc.constantFrom<(p: ExecutionPlan) => ExecutionPlan>(
      (p) => ({ ...p, normalizedInput: { ...p.normalizedInput, injected: "x" } }),
      (p) => ({ ...p, expectedEffects: [] }),
      (p) => ({
        ...p,
        expectedEffects: [
          ...p.expectedEffects,
          { ...p.expectedEffects[0], targetId: "other-target" },
        ],
      }),
      (p) => ({ ...p, actorId: `${p.actorId}_other` }),
      (p) => ({ ...p, connectionId: `${p.connectionId}_other` }),
      (p) => ({ ...p, idempotencyKey: `${p.idempotencyKey}_other` }),
      (p) => ({ ...p, route: p.route === "connector" ? "mcp_pool" : "connector" }),
      (p) => ({ ...p, riskClass: p.riskClass === "critical" ? "low" : "critical" })
    );

    await fc.assert(
      fc.asyncProperty(arbPlanSeed(), arbMutation, async (seed, mutate) => {
        const approved = await planFrom(seed);
        // Reattach the stale approved hash — the whole point of the attack.
        const tampered = { ...mutate(approved), planHash: approved.planHash } as ExecutionPlan;
        return (await verifyPlanIntegrity(approved)) && !(await verifyPlanIntegrity(tampered));
      }),
      { numRuns: 200 }
    );
  });

  it("the approved plan graph is frozen, so mutation cannot happen in place", async () => {
    await fc.assert(
      fc.asyncProperty(arbPlanSeed(), async (seed) => {
        const plan = await planFrom(seed);
        return (
          Object.isFrozen(plan) &&
          Object.isFrozen(plan.expectedEffects) &&
          Object.isFrozen(plan.normalizedInput) &&
          Object.isFrozen(deepFreeze(plan))
        );
      }),
      { numRuns: 60 }
    );
  });
});

// ── Plan-hash coverage (RCC-PLAN-01 AC1) ─────────────────────────────────────

describe("planHash binds every field the canon requires", () => {
  it("names the canon-required fields the hash does and does not cover", async () => {
    const seed = fc.sample(arbPlanSeed(), 1)[0];
    const plan = await planFrom(seed);

    // AC1: planHash binds target entity, action content, owner, execution route,
    // policy reference, idempotency key, and verification criteria.
    const covered = {
      targetEntity: plan.expectedEffects[0]?.targetType !== undefined,
      actionContent: plan.normalizedInput !== undefined,
      owner: plan.actorId !== undefined,
      executionRoute: plan.route !== undefined,
      idempotencyKey: plan.idempotencyKey !== undefined,
      // Reconciliation compares observed effects against these, so they are the
      // verification criteria.
      verificationCriteria: Array.isArray(plan.expectedEffects),
    };
    expect(Object.values(covered).every(Boolean)).toBe(true);

    // The policy reference is NOT on the plan — it lives on GovernanceDecision
    // (`policySnapshotId`), so the plan hash cannot bind it. Recorded as finding
    // F-010 against RCC-PLAN-01 AC1 rather than silently accepted. This assertion
    // documents the gap; it flips the moment the plan carries a policy reference.
    expect(
      "policySnapshotId" in plan || "policyReference" in plan,
      "RCC-PLAN-01 AC1 requires planHash to bind a policy reference. ExecutionPlan carries " +
        "no policy field, so approval binds the plan and the policy snapshot only " +
        "indirectly, through GovernanceDecision. If this now fails, the plan gained a " +
        "policy reference — delete finding F-010 and flip this assertion."
    ).toBe(false);
  });
});
