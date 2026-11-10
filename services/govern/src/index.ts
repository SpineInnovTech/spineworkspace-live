/**
 * SpineWorkspace Governance Service — one decision engine.
 *
 * Governance Law: confidence never grants authority. Every proposed action
 * resolves deterministically to exactly one of allowed | approval_required |
 * blocked, and no other component may reinterpret policy.
 *
 * This worker owns:
 *   - capability resolution → immutable execution plan → governance decision
 *   - approval token issuance
 *   - the authority record Hermes reads before it will execute anything
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

import {
  ApprovalError,
  BINDING_AUTHORIZATION,
  loadPersonalHubSpotGrant,
  PERSONAL_HUBSPOT_UPDATE_TOOL,
  CapabilityFabric,
  D1ApprovalReplayStore,
  D1AuthorityStore,
  D1ConnectionLookup,
  D1IdempotencyStore,
  D1PolicySource,
  D1ResolutionBoundaryLookup,
  D1SpineCacheLookup,
  HostCapabilitySourceProvider,
  IWNativeCapabilitySourceProvider,
  ManagedCapabilitySourceProvider,
  RegistrySpineCanonicalLookup,
  SpineCacheSourceProvider,
  SpineCanonicalSourceProvider,
  createCanonicalRegistry,
  isHealthy,
  issueApprovalToken,
  policySnapshot,
  type ActorContext,
  type CapabilityRouteLookup,
  type ConnectionBindingLookup,
  type ConnectionSourceClassifier,
  type D1Like,
  type ExpectedEffectDraft,
  type EvidenceReference,
  type ExecutionContext,
  type PolicySnapshot,
  type ReconciliationResult,
} from "@spineworkspace/capability";
import { readWorkspaceApprovalQueue } from "./approval-queue";
import { assertFreshExecutionAuthority, ExecutionPreflightDenied } from "./execution-preflight";
import { IntegrationManagementRegistryClient } from "./integration-management-client";

export interface Env {
  DB?: D1Like;
  /**
   * F-V18 repair: single home for `tenant_connections` on the shared edge
   * database (spine-cache) — same database as connector (writer) and
   * loader (reader) bound to EDGE_DB. Governance authority records (plans,
   * decisions, policy snapshots) stay in this service's own DB; connection
   * bindings are shared infrastructure and must not be duplicated per-service.
   */
  CONNECTIONS_DB: D1Like;
  ENVIRONMENT?: string;
  // Secrets Store bindings resolve asynchronously — accept either the raw
  // string (tests/plain secrets) or the SecretsStoreSecret handle.
  SERVICE_SECRET: string | { get(): Promise<string> };
  APPROVAL_SIGNING_SECRET: string | { get(): Promise<string> };
  /** Internal service binding to the durable capability metadata authority. */
  INTEGRATION_MANAGEMENT?: Fetcher;
}

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// ── Actor resolution ────────────────────────────────────────────────────────
// Identity is resolved at the trust boundary (One Auth via the Gateway) and
// forwarded as trusted headers. A browser can never assert its own tenant.

const ACTOR_TYPES = ["human", "twin", "agent", "service"] as const;

function resolveActor(headers: Headers): ActorContext | null {
  const actorId = headers.get("x-actor-id") || headers.get("x-user-id");
  const tenantId = headers.get("x-tenant-id");
  const workspaceId = headers.get("x-workspace-id");
  if (!actorId || !tenantId || !workspaceId) return null;

  const rawType = headers.get("x-actor-type") || "human";
  const actorType = (ACTOR_TYPES as readonly string[]).includes(rawType)
    ? (rawType as ActorContext["actorType"])
    : "service";

  return {
    actorId,
    actorType,
    tenantId,
    workspaceId,
    roles: splitList(headers.get("x-actor-roles")),
    permissions: splitList(headers.get("x-actor-permissions")),
  };
}

function splitList(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/** Unwrap a secret binding: plain string or Secrets Store handle. */
async function secretString(
  raw: string | { get(): Promise<string> } | undefined
): Promise<string | null> {
  if (!raw) return null;
  if (typeof raw === "string") return raw;
  if (typeof raw.get === "function") return raw.get();
  return null;
}

/** Only a trusted service binding may read raw authority records. */
async function isTrustedService(headers: Headers, env: Env): Promise<boolean> {
  const secret = await secretString(env.SERVICE_SECRET);
  if (!secret) return false;
  return headers.get("x-service-secret") === secret;
}

function hasCapabilityRegistry(env: Env): boolean {
  // Unit tests intentionally keep the static registry as a deterministic fixture.
  // Runtime environments must bind Integration Management and may never silently
  // resurrect the process-local registry as execution authority.
  return Boolean(env.INTEGRATION_MANAGEMENT || env.ENVIRONMENT === "test");
}

/**
 * Production capability composition.
 *
 * Runtime metadata always comes from Integration Management's durable registry.
 * The in-memory canonical registry is retained only as an explicit unit-test
 * fixture; production/staging fail closed when the service binding is absent.
 */
function fabricFor(
  db: D1Like,
  connectionsDb?: D1Like,
  env?: Env,
  serviceSecret?: string | null
): CapabilityFabric | null {
  const connections = new D1ConnectionLookup(connectionsDb ?? db);

  const durableRegistry = env?.INTEGRATION_MANAGEMENT
    ? new IntegrationManagementRegistryClient({
        fetcher: env.INTEGRATION_MANAGEMENT,
        serviceSecret: serviceSecret ?? undefined,
      })
    : null;

  const registry =
    durableRegistry ?? (env?.ENVIRONMENT === "test" ? createCanonicalRegistry() : null);
  if (!registry) return null;

  const hostBindings: ConnectionBindingLookup = durableRegistry ?? {
    async listBindings() {
      return [];
    },
  };
  const hostRoutes: CapabilityRouteLookup = durableRegistry ?? {
    async listRoutes() {
      return [];
    },
  };

  // Transitional compatibility for operational tenant_connections. Durable
  // ToolCapability.sourceKind takes precedence inside source providers; this
  // classifier is used only by older catalog entries without source metadata.
  const classifyConnection: ConnectionSourceClassifier = (connection) =>
    connection.connectionType === "pipedream_connect" ? "managed" : "iw-native";

  return new CapabilityFabric(registry, connections, new D1PolicySource(db), {
    providers: [
      new HostCapabilitySourceProvider(registry, hostBindings, hostRoutes),
      // Canonical reads: the durable registry declares which semantic reads the
      // tenant's Spine canonical plane serves — no external binding required.
      new SpineCanonicalSourceProvider(registry, new RegistrySpineCanonicalLookup(registry)),
      new ManagedCapabilitySourceProvider(registry, connections, classifyConnection),
      new IWNativeCapabilitySourceProvider(registry, connections, classifyConnection),
      // Cache reads: CONNECTIONS_DB is bound to spineworkspace-spine-cache —
      // the designated cache plane. The d1/021 anchor stamps freshness;
      // absent/stale anchors never resolve.
      new SpineCacheSourceProvider(
        registry,
        new D1SpineCacheLookup(connectionsDb ?? db),
        SPINE_CACHE_POLICY
      ),
    ],
    authorizationChecker: BINDING_AUTHORIZATION,
  });
}

/**
 * Cache-plane freshness contract (d1/021 `spine_read_cache`). A materialized
 * read may serve resolution only while stamped within this budget and marked
 * complete; per-call `requirements.maxStalenessMs` can tighten it.
 */
const SPINE_CACHE_POLICY = {
  maxStalenessMs: 15 * 60 * 1000,
  allowPartial: false,
} as const;

// ── Schemas ─────────────────────────────────────────────────────────────────

/**
 * Callers describe the effect they expect; they do not name it. The effect's
 * kind, operation and target type are stamped from the resolved tool
 * capability, so a plan cannot claim an effect the capability does not produce.
 */
const ExpectedEffectSchema = z.object({
  targetId: z.string().max(240).optional(),
  description: z.string().min(1).max(2_000),
  assertions: z.record(z.unknown()).optional(),
});

const EvidenceSchema = z.object({
  id: z.string().min(1).max(240),
  kind: z.enum([
    "source_record",
    "spine_entity",
    "projection",
    "twin_reasoning",
    "document",
    "signal",
    "prior_execution",
  ]),
  uri: z.string().max(2_000).optional(),
  capturedAt: z.string().min(1).max(64),
  summary: z.string().max(2_000).optional(),
});

const PrepareSchema = z.object({
  capability_id: z.string().min(1).max(160),
  input: z.record(z.unknown()).default({}),
  connection_id: z.string().max(240).optional(),
  preferred_provider: z.string().max(120).optional(),
  expected_effects: z.array(ExpectedEffectSchema).min(1).max(25),
  evidence: z.array(EvidenceSchema).max(50).default([]),
  correlation_id: z.string().max(120).optional(),
  origin: z.enum(["workbench", "twin", "mcp", "automation"]).default("workbench"),
  work_id: z.string().max(240).optional(),
  entity_id: z.string().max(240).optional(),
  entity_type: z.string().max(120).optional(),
  idempotency_key: z.string().max(240).optional(),
});

const ReconciliationSchema = z
  .object({
    id: z.string().min(1).max(240),
    executionId: z.string().min(1).max(240),
    executionPlanId: z.string().min(1).max(240),
    tenantId: z.string().min(1).max(240),
    workspaceId: z.string().min(1).max(240),
    state: z.enum([
      "dispatched",
      "provider_acknowledged",
      "reconciling",
      "reconciled",
      "partially_reconciled",
      "reconciliation_failed",
      "promoted",
    ]),
    reconciledAt: z.string().min(1).max(64),
  })
  .passthrough();

const ApproveSchema = z.object({
  governance_decision_id: z.string().min(1).max(240),
  execution_plan_id: z.string().min(1).max(240),
  review_notes: z.string().max(4_000).optional(),
  ttl_seconds: z.number().int().min(30).max(3_600).optional(),
});

// ── Health & policy ─────────────────────────────────────────────────────────

app.get("/health", (c) => {
  const reason = !c.env?.DB
    ? "governance_storage_unavailable"
    : !hasCapabilityRegistry(c.env)
      ? "capability_registry_unavailable"
      : undefined;

  return c.json({
    service: "govern",
    status: reason ? "degraded" : "healthy",
    reason,
    environment: c.env?.ENVIRONMENT || "production",
    decision_engine: "capability-fabric/1",
    timestamp: new Date().toISOString(),
  });
});

app.get("/v1/policies", async (c) => {
  // Tenant-scoped policy data: only trusted internal services may resolve a
  // tenant from a forwarded header on this public-reachable worker.
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const snapshot = await new D1PolicySource(c.env.DB).snapshotFor(tenantId);
  return c.json({ success: true, policy_snapshot: publicPolicy(snapshot) });
});

function publicPolicy(snapshot: PolicySnapshot) {
  return {
    id: snapshot.id,
    version: snapshot.version,
    approval_risk_threshold: snapshot.approvalRiskThreshold,
    approval_reversibilities: snapshot.approvalReversibilities,
    blocked_capability_ids: snapshot.blockedCapabilityIds,
    blocked_risk_threshold: snapshot.blockedRiskThreshold,
    approver_roles: snapshot.approverRoles,
    decision_ttl_seconds: snapshot.decisionTtlSeconds,
    evidence_requirements: snapshot.evidenceRequirements,
  };
}

// ── The available capability surface for the current work ───────────────────

app.get("/v1/capabilities", async (c) => {
  // Actor headers are asserted, not authenticated: only a trusted internal
  // service may resolve an actor from forwarded identity headers.
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const actor = resolveActor(c.req.raw.headers);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const fabric = fabricFor(
    c.env.DB,
    c.env.CONNECTIONS_DB,
    c.env,
    await secretString(c.env.SERVICE_SECRET)
  );
  if (!fabric) return c.json({ error: "capability_registry_unavailable" }, 503);

  const boundary = await new D1ResolutionBoundaryLookup(
    c.env.CONNECTIONS_DB ?? c.env.DB
  ).boundaryFor({ tenantId: actor.tenantId });
  const surface = await fabric.describeAvailableActions(actor, { boundary });
  return c.json({ success: true, capabilities: surface });
});

// ── Prepare: intent → capability → connection → plan → decision ─────────────

app.post("/v1/capability/prepare", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const actor = resolveActor(c.req.raw.headers);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const parsed = PrepareSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    return c.json({ error: "invalid_prepare_request", details: parsed.error.flatten() }, 400);
  }
  const body = parsed.data;

  const context: ExecutionContext = {
    correlationId: body.correlation_id || c.req.header("x-correlation-id") || crypto.randomUUID(),
    origin: body.origin,
    workId: body.work_id,
    entityId: body.entity_id,
    entityType: body.entity_type,
  };

  const fabric = fabricFor(
    c.env.DB,
    c.env.CONNECTIONS_DB,
    c.env,
    await secretString(c.env.SERVICE_SECRET)
  );
  if (!fabric) return c.json({ error: "capability_registry_unavailable" }, 503);

  // One Access boundary facet: connection/projection state bounds route
  // eligibility before authority is even evaluated.
  const boundary = await new D1ResolutionBoundaryLookup(
    c.env.CONNECTIONS_DB ?? c.env.DB
  ).boundaryFor({ tenantId: actor.tenantId });
  const prepared = await fabric.prepareAction({
    intent: {
      capabilityId: body.capability_id,
      input: body.input,
      connectionId: body.connection_id,
      preferredProvider: body.preferred_provider,
    },
    actor,
    context,
    expectedEffects: body.expected_effects as readonly ExpectedEffectDraft[],
    evidenceContext: body.evidence as readonly EvidenceReference[],
    idempotencyKey: body.idempotency_key,
    boundary,
  });

  if (!isHealthy(prepared)) {
    // Resolution failures are reported as they are. There is no fallback that
    // fabricates a usable plan.
    const status = prepared.state === "failed" ? 409 : 503;
    return c.json({ success: false, result: prepared }, status);
  }

  const { plan, decision, resolved, binding, resolution } = prepared.data;

  if (plan.toolCapabilityId === PERSONAL_HUBSPOT_UPDATE_TOOL) {
    if (!c.env.CONNECTIONS_DB) return c.json({ error: "connection_store_unavailable" }, 503);
    const grant = await loadPersonalHubSpotGrant(c.env.CONNECTIONS_DB, actor, plan.connectionId);
    if (!grant?.allow_update || grant.company_id !== plan.normalizedInput.accountId ||
        !plan.workId || plan.expectedEffects.length !== 1 ||
        plan.expectedEffects[0].targetId !== grant.company_id ||
        JSON.stringify(plan.expectedEffects[0].assertions) !== JSON.stringify(plan.normalizedInput.fields)) {
      return c.json({ error: "company_grant_required" }, 403);
    }
  }
  const store = new D1AuthorityStore(c.env.DB);
  await store.putExecutionPlan(plan);
  await store.putGovernanceDecision(decision);

  return c.json(
    {
      success: true,
      execution_plan: plan,
      governance_decision: decision,
      // Provider/source identity is provenance for the reviewer, never a control.
      provenance: {
        capability: resolved.semanticCapability.id,
        tool_capability: resolved.toolCapability.id,
        source: resolution.source,
        provider: resolution.provider ?? resolved.toolCapability.provider,
        binding_kind: binding.kind,
        connection_id: binding.id,
        connection_health:
          binding.kind === "spine_native"
            ? binding.plane
            : binding.kind === "operational_connection"
              ? binding.status
              : binding.health,
        terminal_state: resolution.terminalState,
        risk_class: resolved.toolCapability.riskClass,
        reversibility: resolved.toolCapability.reversibility,
      },
      correlation_id: context.correlationId,
    },
    201
  );
});

// ── Approve: issue a single-use approval token ──────────────────────────────

app.post("/v1/approvals", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const approver = resolveActor(c.req.raw.headers);
  if (!approver) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const secret = await secretString(c.env.APPROVAL_SIGNING_SECRET);
  if (!secret) {
    return c.json({ error: "approval_signing_unavailable" }, 503);
  }

  const parsed = ApproveSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    return c.json({ error: "invalid_approval_request", details: parsed.error.flatten() }, 400);
  }

  const store = new D1AuthorityStore(c.env.DB);
  const decision = await store.getGovernanceDecision(
    approver.tenantId,
    parsed.data.governance_decision_id
  );
  if (!decision) return c.json({ error: "governance_decision_not_found" }, 404);

  const plan = await store.getExecutionPlan(approver.tenantId, parsed.data.execution_plan_id);
  if (!plan) return c.json({ error: "execution_plan_not_found" }, 404);

  if (plan.toolCapabilityId === PERSONAL_HUBSPOT_UPDATE_TOOL && plan.actorId !== approver.actorId) {
    return c.json({ error: "personal_grant_owner_required" }, 403);
  }

  if (decision.executionPlanId !== plan.id || decision.planHash !== plan.planHash) {
    return c.json({ error: "decision_plan_mismatch" }, 409);
  }

  const policy = await new D1PolicySource(c.env.DB).snapshotFor(approver.tenantId);

  try {
    const approval = await issueApprovalToken({
      decision,
      approver,
      policy,
      connectionId: plan.connectionId,
      secret,
      ttlSeconds: parsed.data.ttl_seconds,
    });

    return c.json(
      {
        success: true,
        approval_token: approval.token,
        expires_at: approval.claims.expiresAt,
        approved_by: approval.claims.approvedBy,
        execution_plan_id: plan.id,
        governance_decision_id: decision.id,
        review_notes: parsed.data.review_notes,
      },
      201
    );
  } catch (error) {
    if (error instanceof ApprovalError) {
      const status = error.code === "approver_not_authorized" ? 403 : 409;
      return c.json({ error: error.code, message: error.message }, status);
    }
    throw error;
  }
});

app.get("/v1/approvals/workspace-queue", async (c) => {
  c.header("Cache-Control", "private, no-store");
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  const actor = resolveActor(c.req.raw.headers);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (actor.actorType !== "human" || !actor.roles.some((role) => ["owner", "admin"].includes(role.toLowerCase()))) {
    return c.json({ error: "workspace_approval_read_forbidden" }, 403);
  }
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);
  try {
    return c.json(await readWorkspaceApprovalQueue(c.env.DB, actor));
  } catch {
    return c.json({ error: "workspace_approval_queue_unavailable" }, 503);
  }
});

app.get("/v1/approvals", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const actor = resolveActor(c.req.raw.headers);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const status = c.req.query("status") || "pending";
  const targetDecision =
    status === "pending"
      ? "approval_required"
      : status === "allowed" || status === "allow"
        ? "allowed"
        : status === "blocked" || status === "deny"
          ? "blocked"
          : status;

  try {
    const { results } = await c.env.DB.prepare(
      `SELECT d.id as decision_id, d.execution_plan_id, d.decision, d.reason_codes, d.issued_at, d.expires_at,
              p.capability_id, p.tool_capability_id, p.connection_id, p.risk_class, p.reversibility, p.created_at
       FROM governance_decisions d
       JOIN execution_plans p ON d.execution_plan_id = p.id AND d.tenant_id = p.tenant_id
         AND d.workspace_id = p.workspace_id AND d.actor_id = p.actor_id AND d.plan_hash = p.plan_hash
       WHERE d.tenant_id = ? AND d.workspace_id = ? AND d.decision = ?
         AND (p.tool_capability_id <> ? OR p.actor_id = ?)
       ORDER BY d.issued_at DESC
       LIMIT 50`
    )
      .bind(actor.tenantId, actor.workspaceId, targetDecision, PERSONAL_HUBSPOT_UPDATE_TOOL, actor.actorId)
      .all();

    return c.json({ approvals: results ?? [] });
  } catch (_error) {
    return c.json({ approvals: [] });
  }
});

app.post("/v1/approvals/:approvalId/decide", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const approver = resolveActor(c.req.raw.headers);
  if (!approver) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const approvalId = c.req.param("approvalId");
  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const decision = String(body.decision ?? "approve");

  if (decision === "reject" || decision === "deny") {
    // Governance decisions are immutable policy evaluations. No durable human
    // rejection authority is consumed by this lifecycle's execution preflight;
    // a response-only rejection would leave the plan executable and queued.
    return c.json({
      error: "approval_rejection_unsupported",
      message: "Rejection is unavailable because this approval lifecycle has no durable rejection authority. The plan remains unchanged.",
    }, 501);
  }

  const store = new D1AuthorityStore(c.env.DB);
  let governanceDecision = await store.getGovernanceDecision(approver.tenantId, approvalId);
  let plan = null;
  if (governanceDecision) {
    plan = await store.getExecutionPlan(approver.tenantId, governanceDecision.executionPlanId);
  } else {
    plan = await store.getExecutionPlan(approver.tenantId, approvalId);
    if (plan) {
      const row = await c.env.DB.prepare(
        `SELECT id FROM governance_decisions WHERE tenant_id = ? AND execution_plan_id = ? LIMIT 1`
      ).bind(approver.tenantId, plan.id).first<{ id: string }>();
      if (row?.id) {
        governanceDecision = await store.getGovernanceDecision(approver.tenantId, row.id);
      }
    }
  }

  if (!governanceDecision || !plan) {
    return c.json({ error: "governance_decision_not_found" }, 404);
  }
  if (plan.toolCapabilityId === PERSONAL_HUBSPOT_UPDATE_TOOL && plan.actorId !== approver.actorId) {
    return c.json({ error: "personal_grant_owner_required" }, 403);
  }

  const secret = await secretString(c.env.APPROVAL_SIGNING_SECRET);
  if (!secret) {
    return c.json({ error: "approval_signing_unavailable" }, 503);
  }

  const policy = await new D1PolicySource(c.env.DB).snapshotFor(approver.tenantId);
  try {
    const approval = await issueApprovalToken({
      decision: governanceDecision,
      approver,
      policy,
      connectionId: plan.connectionId,
      secret,
      ttlSeconds: typeof body.ttl_seconds === "number" ? body.ttl_seconds : 300,
    });

    return c.json({
      success: true,
      approval_token: approval.token,
      expires_at: approval.claims.expiresAt,
      approved_by: approval.claims.approvedBy,
      execution_plan_id: plan.id,
      governance_decision_id: governanceDecision.id,
      review_notes: body.reason ? String(body.reason) : undefined,
    });
  } catch (error) {
    if (error instanceof ApprovalError) {
      const status = error.code === "approver_not_authorized" ? 403 : 409;
      return c.json({ error: error.code, message: error.message }, status);
    }
    throw error;
  }
});

// ── Actor-facing plan read ──────────────────────────────────────────────────
// A reviewer must be able to see exactly what they are approving.

app.get("/v1/capability/plans/:planId", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const actor = resolveActor(c.req.raw.headers);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const store = new D1AuthorityStore(c.env.DB);
  const plan = await store.getExecutionPlan(actor.tenantId, c.req.param("planId"));
  if (!plan) return c.json({ found: false, plan: null }, 404);

  if (plan.workspaceId !== actor.workspaceId) {
    return c.json({ found: false, plan: null }, 404);
  }

  if (plan.toolCapabilityId === PERSONAL_HUBSPOT_UPDATE_TOOL) {
    if (plan.actorId !== actor.actorId) return c.json({ found: false }, 404);
    const receipt = await c.env.DB.prepare(
      `SELECT id, state, execution_id, reconciled_at FROM execution_reconciliations
       WHERE tenant_id = ? AND workspace_id = ? AND execution_plan_id = ?
       ORDER BY reconciled_at DESC, id DESC LIMIT 1`
    ).bind(plan.tenantId, plan.workspaceId, plan.id).first();
    return c.json({ found: true, plan, receipt });
  }
  return c.json({ found: true, plan });
});

// This internal check consumes persisted authority, never a caller-authored plan.
app.post("/v1/authority/execution-preflight", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  const tenantId = c.req.header("x-tenant-id");
  const parsed = z.object({ execution_plan_id: z.string().min(1), governance_decision_id: z.string().min(1), approved_by: z.string().min(1).optional() }).strict().safeParse(await c.req.json().catch(() => null));
  if (!tenantId || !parsed.success) return c.json({ error: "invalid_preflight_request" }, 400);
  if (!c.env.DB || !c.env.CONNECTIONS_DB) return c.json({ error: "execution_authority_unavailable" }, 503);
  try {
    const store = new D1AuthorityStore(c.env.DB);
    const plan = await store.getExecutionPlan(tenantId, parsed.data.execution_plan_id);
    const decision = await store.getGovernanceDecision(tenantId, parsed.data.governance_decision_id);
    if (!plan || !decision) return c.json({ error: "execution_authority_missing" }, 403);
    const fabric = fabricFor(c.env.DB, c.env.CONNECTIONS_DB, c.env, await secretString(c.env.SERVICE_SECRET));
    if (!fabric) return c.json({ error: "capability_registry_unavailable" }, 503);
    await assertFreshExecutionAuthority({ db: c.env.DB, connectionsDb: c.env.CONNECTIONS_DB, fabric, plan, decision, approvedBy: parsed.data.approved_by });
    return c.json({ allowed: true, plan_hash: plan.planHash, decision_id: decision.id });
  } catch (error) {
    if (error instanceof ExecutionPreflightDenied) return c.json({ error: error.message }, 403);
    return c.json({ error: "execution_authority_unavailable" }, 503);
  }
});

// ── Authority records (trusted service binding only) ────────────────────────
// Hermes reads the plan and decision from here. They are not public.

app.get("/v1/authority/plans/:planId", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const plan = await new D1AuthorityStore(c.env.DB).getExecutionPlan(
    tenantId,
    c.req.param("planId")
  );
  if (!plan) return c.json({ error: "execution_plan_not_found" }, 404);
  return c.json({ execution_plan: plan });
});

app.get("/v1/authority/decisions/:decisionId", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const decision = await new D1AuthorityStore(c.env.DB).getGovernanceDecision(
    tenantId,
    c.req.param("decisionId")
  );
  if (!decision) return c.json({ error: "governance_decision_not_found" }, 404);
  return c.json({ governance_decision: decision });
});

/** Replay guard, exposed so Hermes consumes tokens against one shared store. */
app.post("/v1/authority/approvals/consume", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const body = (await c.req.json().catch(() => ({}))) as {
    jti?: string;
    expires_at_ms?: number;
  };
  if (!body.jti || typeof body.expires_at_ms !== "number") {
    return c.json({ error: "jti and expires_at_ms required" }, 400);
  }

  const consumed = await new D1ApprovalReplayStore(c.env.DB).consume(body.jti, body.expires_at_ms);
  return c.json({ consumed }, consumed ? 200 : 409);
});

/** Execution idempotency, owned here so one dispatch means one dispatch. */
app.post("/v1/authority/idempotency/claim", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const body = (await c.req.json().catch(() => ({}))) as {
    tenant_id?: string;
    idempotency_key?: string;
    execution_id?: string;
  };
  if (!body.tenant_id || !body.idempotency_key || !body.execution_id) {
    return c.json({ error: "tenant_id, idempotency_key and execution_id required" }, 400);
  }

  const store = new D1IdempotencyStore(c.env.DB);
  const claimed = await store.claim(body.tenant_id, body.idempotency_key, body.execution_id);
  const owner = await store.lookup(body.tenant_id, body.idempotency_key);

  return c.json({ claimed, execution_id: owner }, claimed ? 200 : 409);
});

/** Reconciliation results, recorded as evidence before promotion. */
app.post("/v1/authority/reconciliations", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) return c.json({ error: "forbidden" }, 403);
  if (!c.env.DB) return c.json({ error: "governance_storage_unavailable" }, 503);

  const parsed = ReconciliationSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    return c.json({ error: "invalid_reconciliation", details: parsed.error.flatten() }, 400);
  }

  await new D1AuthorityStore(c.env.DB).putReconciliation(
    parsed.data as unknown as ReconciliationResult
  );
  return c.json({ recorded: true }, 201);
});

// ── Pre-flight advisory ─────────────────────────────────────────────────────
// Retained for callers that ask "would this be permitted?" before building a
// plan. It is explicitly NOT an authorization: Hermes refuses anything without
// a governance decision id, so this cannot be mistaken for one.

const CheckActionSchema = z.object({
  action_type: z.string(),
  capability_id: z.string().optional(),
  priority: z.string().optional(),
  parameters: z.record(z.unknown()).optional(),
  entity_id: z.string().optional(),
  tenant_id: z.string().optional(),
});

const ROOT_PROHIBITED_ACTIONS = new Set([
  "db_drop",
  "truncate_all",
  "delete_tenant",
  "hard_delete_all",
]);

app.post("/v1/check", async (c) => {
  if (!(await isTrustedService(c.req.raw.headers, c.env))) {
    return c.json({ error: "forbidden" }, 403);
  }
  const body = await c.req.json().catch(() => ({}));
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();
  const parsed = CheckActionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid action check payload", details: parsed.error.issues }, 400);
  }

  const tenantId = c.req.header("x-tenant-id") || parsed.data.tenant_id || "default";
  const snapshot = c.env.DB
    ? await new D1PolicySource(c.env.DB).snapshotFor(tenantId)
    : policySnapshot(tenantId);

  const { action_type, capability_id } = parsed.data;

  if (
    ROOT_PROHIBITED_ACTIONS.has(action_type) ||
    (capability_id && snapshot.blockedCapabilityIds.includes(capability_id))
  ) {
    return c.json(
      {
        success: false,
        data: {
          allowed: false,
          reason: `Action ${action_type} is prohibited by tenant policy`,
          requires_hitl: true,
          authoritative: false,
          requires_execution_plan: true,
        },
        correlation_id: correlationId,
      },
      403
    );
  }

  // Anything that is not an explicit read is treated as requiring approval at
  // pre-flight. The binding decision is still made on an execution plan.
  const isRead = action_type.startsWith("read_") || action_type.startsWith("get_");

  return c.json({
    success: true,
    data: {
      allowed: true,
      requires_hitl: !isRead,
      action_type,
      tenant_id: tenantId,
      policy_snapshot_id: snapshot.id,
      authoritative: false,
      requires_execution_plan: true,
      message:
        "Pre-flight advisory only. Execution requires a governance decision issued against an immutable execution plan.",
    },
    correlation_id: correlationId,
  });
});

app.notFound((c) => c.json({ error: "not_found", path: c.req.path }, 404));

export default app;
