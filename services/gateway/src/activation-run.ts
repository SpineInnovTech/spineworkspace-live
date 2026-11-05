/**
 * Activation Run — the resumable activation sequence.
 *
 *   discovery → consent → configuration → binding → hydration → projection → verification
 *
 *   POST /api/v1/activation/runs                        start a run
 *   GET  /api/v1/activation/runs                        list this tenant's runs
 *   GET  /api/v1/activation/runs/:id                    run detail (steps + evidence)
 *   POST /api/v1/activation/runs/:id/steps/:step        execute or retry one step
 *   POST /api/v1/activation/runs/:id/resume             re-enter at the first unfinished step
 *   POST /api/v1/activation/runs/:id/rollback           reverse the completed steps
 *
 * Two invariants this module exists to hold:
 *
 *   1. Saving configuration never displays active. The `configuration` step
 *      persists a versioned config and leaves the run `in_progress`. Only
 *      `verification` — an independent readback of the persisted record — can
 *      move a run to `ready`.
 *   2. A failed activation never displays healthy. `failed`, `blocked` and
 *      `awaiting_input` are distinct, persisted states with a code and a
 *      message; the run keeps `current_step` on the step that did not close, so
 *      resume re-enters exactly there.
 *
 * Tenant and actor come from the Gateway-verified session. The request body
 * never selects scope, and every statement filters on tenant_id, so a second
 * tenant reading a run id gets 404 rather than another tenant's evidence.
 */

import { authorizeActivationAgents } from "@spineworkspace/workbench-config";
import {
  canWriteActivation,
  hashActivationConfig,
  planActivationWrite,
  validateActivationConfig,
  type ActivationConfig,
} from "./onboarding-activation";

// ---------------------------------------------------------------------------
// Step model
// ---------------------------------------------------------------------------

export const ACTIVATION_STEP_IDS = [
  "discovery",
  "consent",
  "configuration",
  "binding",
  "hydration",
  "projection",
  "verification",
] as const;

export type ActivationStepId = (typeof ACTIVATION_STEP_IDS)[number];

export interface ActivationStepDefinition {
  id: ActivationStepId;
  ordinal: number;
  label: string;
  description: string;
  /** What the operator must supply for this step, or null when it is a read. */
  input: string | null;
}

export const ACTIVATION_STEP_DEFINITIONS: readonly ActivationStepDefinition[] = [
  {
    id: "discovery",
    ordinal: 1,
    label: "Discovery",
    description: "Read the connections this tenant already holds and which sources they authorize.",
    input: null,
  },
  {
    id: "consent",
    ordinal: 2,
    label: "Consent",
    description: "Record the scopes the operator grants for the chosen source.",
    input: "sourceId, grantedScopes",
  },
  {
    id: "configuration",
    ordinal: 3,
    label: "Configuration",
    description: "Validate and persist a versioned activation configuration.",
    input: "config",
  },
  {
    id: "binding",
    ordinal: 4,
    label: "Binding",
    description: "Bind the connector binding and Spine connection to this run.",
    input: "connectorBindingId, spineConnectionId",
  },
  {
    id: "hydration",
    ordinal: 5,
    label: "Hydration",
    description: "Record the initial hydration reported by the owning service.",
    input: "hydrationRef",
  },
  {
    id: "projection",
    ordinal: 6,
    label: "Projection",
    description: "Invalidate the projections this activation changed.",
    input: null,
  },
  {
    id: "verification",
    ordinal: 7,
    label: "Verification",
    description: "Read the persisted record back and compare it to the plan.",
    input: null,
  },
];

const STEP_BY_ID = new Map(ACTIVATION_STEP_DEFINITIONS.map((step) => [step.id, step]));

export function isActivationStepId(value: string): value is ActivationStepId {
  return STEP_BY_ID.has(value as ActivationStepId);
}

export function nextStepId(stepId: ActivationStepId): ActivationStepId | null {
  const index = ACTIVATION_STEP_IDS.indexOf(stepId);
  return index >= 0 && index < ACTIVATION_STEP_IDS.length - 1
    ? ACTIVATION_STEP_IDS[index + 1]
    : null;
}

// ---------------------------------------------------------------------------
// Status model
// ---------------------------------------------------------------------------

export const ACTIVATION_RUN_STATUSES = [
  "in_progress",
  "awaiting_input",
  "blocked",
  "failed",
  "ready",
  "rolled_back",
] as const;

export type ActivationRunStatus = (typeof ACTIVATION_RUN_STATUSES)[number];

export const ACTIVATION_STEP_STATUSES = [
  "pending",
  "in_progress",
  "awaiting_input",
  "blocked",
  "succeeded",
  "failed",
  "skipped",
  "rolled_back",
] as const;

export type ActivationStepStatus = (typeof ACTIVATION_STEP_STATUSES)[number];

/** A step that has closed successfully and therefore needs no further work. */
export function isClosedStep(status: ActivationStepStatus): boolean {
  return status === "succeeded" || status === "skipped" || status === "rolled_back";
}

/** Run statuses that may still be advanced. `ready` and `rolled_back` are terminal. */
export function isAdvanceableRun(status: ActivationRunStatus): boolean {
  return status === "in_progress" || status === "awaiting_input" || status === "blocked" || status === "failed";
}

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

export interface ActivationRunRow {
  run_id: string;
  tenant_id: string;
  workspace_id: string;
  actor_id: string;
  source_kind: string;
  source_ref: string;
  status: ActivationRunStatus;
  current_step: ActivationStepId;
  plan_hash: string | null;
  config_version: number | null;
  failure_code: string | null;
  failure_message: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface ActivationStepRow {
  run_id: string;
  tenant_id: string;
  step_id: ActivationStepId;
  ordinal: number;
  status: ActivationStepStatus;
  attempt: number;
  detail: string | null;
  failure_code: string | null;
  failure_message: string | null;
  started_at: string | null;
  finished_at: string | null;
}

export interface ActivationEvidenceRow {
  evidence_id: string;
  run_id: string;
  tenant_id: string;
  step_id: ActivationStepId;
  kind: string;
  source: string;
  digest: string | null;
  payload_json: string;
  recorded_at: string;
}

export interface ActivationEvidenceView {
  evidenceId: string;
  stepId: ActivationStepId;
  kind: string;
  source: string;
  digest: string | null;
  payload: Record<string, unknown>;
  recordedAt: string;
}

export interface ActivationStepView {
  stepId: ActivationStepId;
  ordinal: number;
  label: string;
  description: string;
  input: string | null;
  status: ActivationStepStatus;
  attempt: number;
  detail: string | null;
  failure: { code: string; message: string } | null;
  startedAt: string | null;
  finishedAt: string | null;
  evidence: ActivationEvidenceView[];
}

export interface ActivationNextAction {
  kind: "execute" | "retry" | "resume" | "rollback" | "none";
  stepId: ActivationStepId | null;
  label: string;
}

export interface ActivationRunView {
  runId: string;
  workspaceId: string;
  sourceKind: string;
  sourceRef: string;
  status: ActivationRunStatus;
  currentStep: ActivationStepId;
  planHash: string | null;
  configVersion: number | null;
  failure: { code: string; message: string } | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  steps: ActivationStepView[];
  nextAction: ActivationNextAction;
}

// ---------------------------------------------------------------------------
// Dependencies
// ---------------------------------------------------------------------------

export interface DiscoveredSource {
  id: string;
  name: string;
  kind: string;
  via: string;
  status: "inherited" | "available" | "requires-auth";
}

export type ProjectionInvalidationOutcome =
  | { ok: true; keys: string[] }
  | { ok: false; reason: string };

export interface ActivationRunDeps {
  db?: D1Database;
  resolveWorkspaceId: (tenantId: string) => Promise<string>;
  /** Work role from the verified membership record, never from the request. */
  loadWorkRole: (tenantId: string, actorId: string) => Promise<string | null>;
  /** Authorized connections this tenant already holds. */
  discoverSources: (tenantId: string, actorId: string) => Promise<DiscoveredSource[]>;
  /** Independent readback of the persisted activation config. */
  readPersistedActivation: (
    tenantId: string,
    workspaceId: string
  ) => Promise<{ version: number; contentHash: string } | null>;
  /** Projection invalidation hop. Reports unavailability instead of hiding it. */
  invalidateProjections: (input: {
    tenantId: string;
    workspaceId: string;
    configSha: string | null;
  }) => Promise<ProjectionInvalidationOutcome>;
  now?: () => string;
  newId?: () => string;
}

export interface ActivationRunScope {
  tenantId: string | null;
  actorId: string;
  /** Verified tenant membership role (owner/admin/member…). */
  membershipRole: string | null;
}

/** Any active membership may read a run; only workspace authorities may write. */
export function canReadActivation(membershipRole: string | null): boolean {
  return typeof membershipRole === "string" && membershipRole.length > 0;
}

// ---------------------------------------------------------------------------
// Step outcomes
// ---------------------------------------------------------------------------

interface EvidenceInput {
  kind: string;
  source: string;
  digest?: string | null;
  payload: Record<string, unknown>;
}

type StepOutcome =
  | {
      status: "succeeded";
      detail: string;
      evidence: EvidenceInput[];
      patch?: { planHash?: string; configVersion?: number };
    }
  | { status: "awaiting_input"; detail: string; evidence?: EvidenceInput[] }
  | { status: "blocked"; detail: string; code: string; evidence?: EvidenceInput[] }
  | { status: "failed"; detail: string; code: string; evidence?: EvidenceInput[] };

function succeeded(
  detail: string,
  evidence: EvidenceInput[],
  patch?: { planHash?: string; configVersion?: number }
): StepOutcome {
  return { status: "succeeded", detail, evidence, ...(patch ? { patch } : {}) };
}

function awaitingInput(detail: string, evidence?: EvidenceInput[]): StepOutcome {
  return { status: "awaiting_input", detail, ...(evidence ? { evidence } : {}) };
}

function blocked(detail: string, code: string, evidence?: EvidenceInput[]): StepOutcome {
  return { status: "blocked", detail, code, ...(evidence ? { evidence } : {}) };
}

function failed(detail: string, code: string, evidence?: EvidenceInput[]): StepOutcome {
  return { status: "failed", detail, code, ...(evidence ? { evidence } : {}) };
}

// ---------------------------------------------------------------------------
// Input parsing
// ---------------------------------------------------------------------------

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function trimmedString(value: unknown, max = 512): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

function stringList(value: unknown, max = 64): string[] | null {
  if (!Array.isArray(value) || value.length > max) return null;
  const out: string[] = [];
  for (const entry of value) {
    const item = trimmedString(entry, 256);
    if (!item) return null;
    out.push(item);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Step execution
// ---------------------------------------------------------------------------

interface StepContext {
  run: ActivationRunRow;
  steps: ActivationStepRow[];
  evidence: ActivationEvidenceRow[];
  body: Record<string, unknown>;
  deps: ActivationRunDeps;
  scope: ActivationRunScope;
}

function evidenceFor(stepId: ActivationStepId, rows: ActivationEvidenceRow[]): ActivationEvidenceRow[] {
  return rows.filter((row) => row.step_id === stepId);
}

function parseEvidencePayload(row: ActivationEvidenceRow): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(row.payload_json));
  } catch {
    return {};
  }
}

async function runDiscoveryStep(ctx: StepContext): Promise<StepOutcome> {
  let sources: DiscoveredSource[];
  try {
    sources = await ctx.deps.discoverSources(ctx.run.tenant_id, ctx.scope.actorId);
  } catch {
    return blocked(
      "The connected-ecosystem read is unavailable, so no source can be confirmed.",
      "discovery_unavailable"
    );
  }

  const usable = sources.filter((s) => s.status === "available" || s.status === "inherited");
  const evidence: EvidenceInput[] = sources.map((source) => ({
    kind: "discovered_source",
    source: "connected_ecosystem",
    payload: {
      id: source.id,
      name: source.name,
      kind: source.kind,
      via: source.via,
      status: source.status,
    },
  }));

  if (usable.length === 0) {
    return awaitingInput(
      sources.length === 0
        ? "No connection is authorized for this tenant yet. Connect a source, then retry discovery."
        : "Connections exist but none is authorized for ingestion. Grant access, then retry discovery.",
      evidence
    );
  }

  return succeeded(
    `${usable.length} authorized source${usable.length === 1 ? "" : "s"} discovered.`,
    evidence
  );
}

function runConsentStep(ctx: StepContext): StepOutcome {
  const sourceId = trimmedString(ctx.body.sourceId);
  const grantedScopes = stringList(ctx.body.grantedScopes);
  if (!sourceId) return awaitingInput("Select the source this activation consents to.");
  if (!grantedScopes) return awaitingInput("Provide the granted scopes as a list of strings.");

  const discovered = evidenceFor("discovery", ctx.evidence)
    .map(parseEvidencePayload)
    .filter((payload) => payload.id === sourceId);
  if (discovered.length === 0) {
    return failed(
      `Source ${sourceId} was not reported by discovery for this run.`,
      "consent_source_not_discovered"
    );
  }
  if (grantedScopes.length === 0) {
    return awaitingInput("No scope was granted, so consent is not recorded.");
  }

  const consentPayload = asRecord(ctx.body.consentPayload);
  return succeeded(`Consent recorded for ${sourceId} with ${grantedScopes.length} scope(s).`, [
    {
      kind: "consent",
      source: "operator",
      payload: {
        sourceId,
        grantedScopes,
        consentPayloadKeys: Object.keys(consentPayload).sort(),
      },
    },
  ]);
}

async function runConfigurationStep(ctx: StepContext): Promise<StepOutcome> {
  const validation = validateActivationConfig(ctx.body.config);
  if (!validation.ok) {
    return failed(validation.issues.join("; "), "configuration_invalid");
  }

  const workRole = await ctx.deps.loadWorkRole(ctx.run.tenant_id, ctx.scope.actorId);
  const decision = authorizeActivationAgents(workRole, validation.config.agents);
  if (!decision.ok) {
    return failed(
      `Agents not authorized for this role: ${decision.unauthorized.join(", ")}`,
      "configuration_agents_not_authorized"
    );
  }

  const config: ActivationConfig = { ...validation.config, agents: decision.agents };
  const contentHash = await hashActivationConfig(config);
  const db = ctx.deps.db;
  if (!db) return blocked("The activation store is unavailable.", "activation_store_unavailable");

  const latest = await db
    .prepare(
      `SELECT version, content_hash FROM workspace_activations
        WHERE tenant_id = ? AND workspace_id = ?
        ORDER BY version DESC LIMIT 1`
    )
    .bind(ctx.run.tenant_id, ctx.run.workspace_id)
    .first<{ version: number; content_hash: string }>();

  const plan = planActivationWrite(
    latest ? { version: latest.version, contentHash: latest.content_hash } : null,
    contentHash
  );

  if (plan.kind === "insert") {
    await db
      .prepare(
        `INSERT INTO workspace_activations
           (workspace_id, version, tenant_id, actor_id, config_json, content_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        ctx.run.workspace_id,
        plan.version,
        ctx.run.tenant_id,
        ctx.scope.actorId,
        JSON.stringify(config),
        contentHash,
        (ctx.deps.now ?? (() => new Date().toISOString()))()
      )
      .run();
  }

  return succeeded(
    plan.kind === "reuse"
      ? `Configuration unchanged — reusing version ${plan.version}.`
      : `Configuration saved as version ${plan.version}. Activation is not active until verification closes.`,
    [
      {
        kind: "configuration",
        source: "workspace_activations",
        digest: contentHash,
        payload: {
          version: plan.version,
          contentHash,
          idempotent: plan.kind === "reuse",
          governancePosture: config.governancePosture,
          projectionDepth: config.projectionDepth,
          agentCount: config.agents.length,
        },
      },
    ],
    { planHash: contentHash, configVersion: plan.version }
  );
}

async function runBindingStep(ctx: StepContext): Promise<StepOutcome> {
  const connectorBindingId = trimmedString(ctx.body.connectorBindingId);
  const spineConnectionId = trimmedString(ctx.body.spineConnectionId);
  const credentialRef = trimmedString(ctx.body.credentialRef);
  if (!connectorBindingId) return awaitingInput("Provide the connector binding id to bind.");
  if (!spineConnectionId) return awaitingInput("Provide the Spine connection id to bind.");

  const db = ctx.deps.db;
  if (!db) return blocked("The activation store is unavailable.", "activation_store_unavailable");

  await db
    .prepare(
      `INSERT OR REPLACE INTO spine_activation_bindings
         (run_id, tenant_id, connector_binding_id, spine_connection_id, credential_ref, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(
      ctx.run.run_id,
      ctx.run.tenant_id,
      connectorBindingId,
      spineConnectionId,
      credentialRef,
      (ctx.deps.now ?? (() => new Date().toISOString()))()
    )
    .run();

  return succeeded("Connector binding and Spine connection recorded.", [
    {
      kind: "binding",
      source: "spine_activation_bindings",
      payload: {
        connectorBindingId,
        spineConnectionId,
        // The reference is custody metadata, never the credential itself.
        credentialRefPresent: credentialRef !== null,
      },
    },
  ]);
}

function runHydrationStep(ctx: StepContext): StepOutcome {
  const hydrationRef = trimmedString(ctx.body.hydrationRef);
  if (!hydrationRef) {
    return awaitingInput(
      "Initial hydration has not been reported by the owning service. Record the hydration reference once it completes."
    );
  }
  return succeeded("Initial hydration reported by the owning service.", [
    { kind: "hydration", source: "loader", payload: { hydrationRef } },
  ]);
}

async function runProjectionStep(ctx: StepContext): Promise<StepOutcome> {
  const outcome = await ctx.deps.invalidateProjections({
    tenantId: ctx.run.tenant_id,
    workspaceId: ctx.run.workspace_id,
    configSha: ctx.run.plan_hash,
  });

  if (!outcome.ok) {
    return blocked(
      `Projection invalidation is unavailable (${outcome.reason}). Projections may be stale.`,
      "projection_invalidation_unavailable",
      [
        {
          kind: "projection_invalidation",
          source: "context_fetch",
          payload: { ok: false, reason: outcome.reason },
        },
      ]
    );
  }

  return succeeded(
    `Projection invalidation accepted for ${outcome.keys.length} key(s).`,
    [
      {
        kind: "projection_invalidation",
        source: "context_fetch",
        payload: { ok: true, keys: outcome.keys },
      },
    ]
  );
}

async function runVerificationStep(ctx: StepContext): Promise<StepOutcome> {
  if (!ctx.run.plan_hash) {
    return failed(
      "No configuration plan hash is recorded for this run, so there is nothing to verify.",
      "verification_no_plan"
    );
  }

  let persisted: { version: number; contentHash: string } | null;
  try {
    persisted = await ctx.deps.readPersistedActivation(ctx.run.tenant_id, ctx.run.workspace_id);
  } catch {
    return blocked("The persisted activation record could not be read back.", "verification_readback_unavailable");
  }

  if (!persisted) {
    return failed(
      "Readback found no persisted activation record for this workspace.",
      "verification_record_missing"
    );
  }

  const bindingEvidence = evidenceFor("binding", ctx.evidence);
  if (bindingEvidence.length === 0) {
    return failed(
      "Readback found no recorded binding for this run, so the connection is not verified.",
      "verification_binding_missing"
    );
  }

  if (persisted.contentHash !== ctx.run.plan_hash) {
    return failed(
      `Readback hash ${persisted.contentHash.slice(0, 12)} does not match the planned ${ctx.run.plan_hash.slice(0, 12)}.`,
      "verification_mismatch",
      [
        {
          kind: "readback",
          source: "workspace_activations",
          digest: persisted.contentHash,
          payload: { version: persisted.version, matchesPlan: false },
        },
      ]
    );
  }

  return succeeded(`Readback matches the plan at version ${persisted.version}.`, [
    {
      kind: "readback",
      source: "workspace_activations",
      digest: persisted.contentHash,
      payload: { version: persisted.version, matchesPlan: true },
    },
  ]);
}

async function executeStep(stepId: ActivationStepId, ctx: StepContext): Promise<StepOutcome> {
  switch (stepId) {
    case "discovery":
      return runDiscoveryStep(ctx);
    case "consent":
      return runConsentStep(ctx);
    case "configuration":
      return runConfigurationStep(ctx);
    case "binding":
      return runBindingStep(ctx);
    case "hydration":
      return runHydrationStep(ctx);
    case "projection":
      return runProjectionStep(ctx);
    case "verification":
      return runVerificationStep(ctx);
  }
}

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function respond(body: unknown, status: number, corsOrigin: string): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": corsOrigin },
  });
}

function toRunView(
  run: ActivationRunRow,
  steps: ActivationStepRow[],
  evidence: ActivationEvidenceRow[]
): ActivationRunView {
  const stepViews: ActivationStepView[] = ACTIVATION_STEP_DEFINITIONS.map((definition) => {
    const row = steps.find((candidate) => candidate.step_id === definition.id);
    return {
      stepId: definition.id,
      ordinal: definition.ordinal,
      label: definition.label,
      description: definition.description,
      input: definition.input,
      status: row?.status ?? "pending",
      attempt: row?.attempt ?? 0,
      detail: row?.detail ?? null,
      failure:
        row?.failure_code && row.failure_message
          ? { code: row.failure_code, message: row.failure_message }
          : null,
      startedAt: row?.started_at ?? null,
      finishedAt: row?.finished_at ?? null,
      evidence: evidence
        .filter((item) => item.step_id === definition.id)
        .map((item) => ({
          evidenceId: item.evidence_id,
          stepId: item.step_id,
          kind: item.kind,
          source: item.source,
          digest: item.digest,
          payload: parseEvidencePayload(item),
          recordedAt: item.recorded_at,
        })),
    };
  });

  return {
    runId: run.run_id,
    workspaceId: run.workspace_id,
    sourceKind: run.source_kind,
    sourceRef: run.source_ref,
    status: run.status,
    currentStep: run.current_step,
    planHash: run.plan_hash,
    configVersion: run.config_version,
    failure:
      run.failure_code && run.failure_message
        ? { code: run.failure_code, message: run.failure_message }
        : null,
    createdAt: run.created_at,
    updatedAt: run.updated_at,
    completedAt: run.completed_at,
    steps: stepViews,
    nextAction: deriveNextAction(run, stepViews),
  };
}

/**
 * The single actionable next step for the operator. The UI renders this
 * verbatim so a partial state is never a dead end and never a false "ready".
 */
export function deriveNextAction(
  run: ActivationRunRow,
  steps: ActivationStepView[]
): ActivationNextAction {
  if (run.status === "ready") {
    return { kind: "none", stepId: null, label: "Activation verified" };
  }
  if (run.status === "rolled_back") {
    return { kind: "none", stepId: null, label: "Run rolled back" };
  }

  const current = steps.find((step) => step.stepId === run.current_step);
  if (!current) return { kind: "none", stepId: null, label: "No step to run" };

  if (current.status === "failed" || current.status === "blocked") {
    return {
      kind: "retry",
      stepId: current.stepId,
      label: `Retry ${current.label.toLowerCase()} from the failed step`,
    };
  }
  if (current.status === "awaiting_input") {
    return {
      kind: "execute",
      stepId: current.stepId,
      label: `Provide input for ${current.label.toLowerCase()}`,
    };
  }
  return {
    kind: "execute",
    stepId: current.stepId,
    label: `Run ${current.label.toLowerCase()}`,
  };
}

async function readRun(
  db: D1Database,
  tenantId: string,
  runId: string
): Promise<ActivationRunRow | null> {
  return db
    .prepare(`SELECT * FROM spine_activation_runs WHERE run_id = ? AND tenant_id = ?`)
    .bind(runId, tenantId)
    .first<ActivationRunRow>();
}

async function readSteps(
  db: D1Database,
  tenantId: string,
  runId: string
): Promise<ActivationStepRow[]> {
  const result = await db
    .prepare(
      `SELECT * FROM spine_activation_steps
        WHERE run_id = ? AND tenant_id = ? ORDER BY ordinal ASC`
    )
    .bind(runId, tenantId)
    .all<ActivationStepRow>();
  return result.results ?? [];
}

async function readEvidence(
  db: D1Database,
  tenantId: string,
  runId: string
): Promise<ActivationEvidenceRow[]> {
  const result = await db
    .prepare(
      `SELECT * FROM spine_activation_evidence
        WHERE run_id = ? AND tenant_id = ? ORDER BY recorded_at ASC`
    )
    .bind(runId, tenantId)
    .all<ActivationEvidenceRow>();
  return result.results ?? [];
}

async function writeEvidence(
  db: D1Database,
  run: ActivationRunRow,
  stepId: ActivationStepId,
  items: EvidenceInput[],
  now: string,
  newId: () => string
): Promise<void> {
  for (const item of items) {
    await db
      .prepare(
        `INSERT INTO spine_activation_evidence
           (evidence_id, run_id, tenant_id, step_id, kind, source, digest, payload_json, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        newId(),
        run.run_id,
        run.tenant_id,
        stepId,
        item.kind,
        item.source,
        item.digest ?? null,
        JSON.stringify(item.payload),
        now
      )
      .run();
  }
}

async function updateStep(
  db: D1Database,
  run: ActivationRunRow,
  stepId: ActivationStepId,
  patch: {
    status: ActivationStepStatus;
    attempt: number;
    detail: string | null;
    failureCode?: string | null;
    failureMessage?: string | null;
    startedAt?: string | null;
    finishedAt?: string | null;
  }
): Promise<void> {
  await db
    .prepare(
      `UPDATE spine_activation_steps
          SET status = ?, attempt = ?, detail = ?, failure_code = ?, failure_message = ?,
              started_at = COALESCE(?, started_at), finished_at = ?
        WHERE run_id = ? AND tenant_id = ? AND step_id = ?`
    )
    .bind(
      patch.status,
      patch.attempt,
      patch.detail,
      patch.failureCode ?? null,
      patch.failureMessage ?? null,
      patch.startedAt ?? null,
      patch.finishedAt ?? null,
      run.run_id,
      run.tenant_id,
      stepId
    )
    .run();
}

async function updateRun(
  db: D1Database,
  run: ActivationRunRow,
  patch: {
    status: ActivationRunStatus;
    currentStep: ActivationStepId;
    planHash?: string | null;
    configVersion?: number | null;
    failureCode?: string | null;
    failureMessage?: string | null;
    completedAt?: string | null;
    updatedAt: string;
  }
): Promise<void> {
  await db
    .prepare(
      `UPDATE spine_activation_runs
          SET status = ?, current_step = ?,
              plan_hash = COALESCE(?, plan_hash),
              config_version = COALESCE(?, config_version),
              failure_code = ?, failure_message = ?,
              completed_at = ?, updated_at = ?
        WHERE run_id = ? AND tenant_id = ?`
    )
    .bind(
      patch.status,
      patch.currentStep,
      patch.planHash ?? null,
      patch.configVersion ?? null,
      patch.failureCode ?? null,
      patch.failureMessage ?? null,
      patch.completedAt ?? null,
      patch.updatedAt,
      run.run_id,
      run.tenant_id
    )
    .run();
}

// ---------------------------------------------------------------------------
// Operations
// ---------------------------------------------------------------------------

const SOURCE_KINDS = ["connector", "host", "provider"] as const;

async function startRun(
  request: Request,
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  corsOrigin: string
): Promise<Response> {
  if (!canWriteActivation(scope.membershipRole)) {
    return respond({ error: "activation_forbidden" }, 403, corsOrigin);
  }
  const db = deps.db;
  if (!db) return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);

  const body = asRecord(await request.json().catch(() => null));
  const sourceKind = trimmedString(body.sourceKind, 32);
  const sourceRef = trimmedString(body.sourceRef);
  if (!sourceKind || !(SOURCE_KINDS as readonly string[]).includes(sourceKind)) {
    return respond(
      { error: "activation_invalid", issues: [`sourceKind must be one of ${SOURCE_KINDS.join(", ")}`] },
      422,
      corsOrigin
    );
  }
  if (!sourceRef) {
    return respond({ error: "activation_invalid", issues: ["sourceRef is required"] }, 422, corsOrigin);
  }

  let workspaceId: string;
  try {
    workspaceId = await deps.resolveWorkspaceId(scope.tenantId as string);
  } catch {
    return respond({ error: "workspace_unavailable", retryable: true }, 503, corsOrigin);
  }

  const now = (deps.now ?? (() => new Date().toISOString()))();
  const newId = deps.newId ?? (() => crypto.randomUUID());
  const runId = newId();

  const run: ActivationRunRow = {
    run_id: runId,
    tenant_id: scope.tenantId as string,
    workspace_id: workspaceId,
    actor_id: scope.actorId,
    source_kind: sourceKind,
    source_ref: sourceRef,
    status: "in_progress",
    current_step: "discovery",
    plan_hash: null,
    config_version: null,
    failure_code: null,
    failure_message: null,
    created_at: now,
    updated_at: now,
    completed_at: null,
  };

  await db
    .prepare(
      `INSERT INTO spine_activation_runs
         (run_id, tenant_id, workspace_id, actor_id, source_kind, source_ref, status,
          current_step, plan_hash, config_version, failure_code, failure_message,
          created_at, updated_at, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      run.run_id,
      run.tenant_id,
      run.workspace_id,
      run.actor_id,
      run.source_kind,
      run.source_ref,
      run.status,
      run.current_step,
      null,
      null,
      null,
      null,
      run.created_at,
      run.updated_at,
      null
    )
    .run();

  for (const definition of ACTIVATION_STEP_DEFINITIONS) {
    await db
      .prepare(
        `INSERT INTO spine_activation_steps
           (run_id, tenant_id, step_id, ordinal, status, attempt, detail,
            failure_code, failure_message, started_at, finished_at)
         VALUES (?, ?, ?, ?, 'pending', 0, NULL, NULL, NULL, NULL, NULL)`
      )
      .bind(run.run_id, run.tenant_id, definition.id, definition.ordinal)
      .run();
  }

  const steps = await readSteps(db, run.tenant_id, run.run_id);
  return respond({ run: toRunView(run, steps, []) }, 201, corsOrigin);
}

async function listRuns(
  request: Request,
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  corsOrigin: string
): Promise<Response> {
  const db = deps.db;
  if (!db) return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);

  const url = new URL(request.url);
  const requested = Number(url.searchParams.get("limit") ?? "20");
  const limit = Number.isFinite(requested) ? Math.min(Math.max(Math.trunc(requested), 1), 50) : 20;

  const result = await db
    .prepare(
      `SELECT * FROM spine_activation_runs
        WHERE tenant_id = ? ORDER BY created_at DESC LIMIT ?`
    )
    .bind(scope.tenantId as string, limit)
    .all<ActivationRunRow>();

  const runs = result.results ?? [];
  return respond(
    {
      runs: runs.map((run) => ({
        runId: run.run_id,
        workspaceId: run.workspace_id,
        sourceKind: run.source_kind,
        sourceRef: run.source_ref,
        status: run.status,
        currentStep: run.current_step,
        configVersion: run.config_version,
        failure:
          run.failure_code && run.failure_message
            ? { code: run.failure_code, message: run.failure_message }
            : null,
        createdAt: run.created_at,
        updatedAt: run.updated_at,
        completedAt: run.completed_at,
      })),
    },
    200,
    corsOrigin
  );
}

async function getRun(
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  runId: string,
  corsOrigin: string
): Promise<Response> {
  const db = deps.db;
  if (!db) return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);

  const run = await readRun(db, scope.tenantId as string, runId);
  // A run belonging to another tenant is indistinguishable from a missing run.
  if (!run) return respond({ error: "activation_run_not_found" }, 404, corsOrigin);

  const [steps, evidence] = await Promise.all([
    readSteps(db, run.tenant_id, run.run_id),
    readEvidence(db, run.tenant_id, run.run_id),
  ]);
  return respond({ run: toRunView(run, steps, evidence) }, 200, corsOrigin);
}

async function executeRunStep(
  request: Request,
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  runId: string,
  stepId: string,
  corsOrigin: string
): Promise<Response> {
  if (!canWriteActivation(scope.membershipRole)) {
    return respond({ error: "activation_forbidden" }, 403, corsOrigin);
  }
  if (!isActivationStepId(stepId)) {
    return respond({ error: "activation_step_unknown", stepId }, 404, corsOrigin);
  }
  const db = deps.db;
  if (!db) return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);

  const run = await readRun(db, scope.tenantId as string, runId);
  if (!run) return respond({ error: "activation_run_not_found" }, 404, corsOrigin);
  if (!isAdvanceableRun(run.status)) {
    return respond(
      { error: "activation_run_closed", status: run.status },
      409,
      corsOrigin
    );
  }
  if (run.current_step !== stepId) {
    return respond(
      {
        error: "activation_step_out_of_order",
        expected: run.current_step,
        requested: stepId,
      },
      409,
      corsOrigin
    );
  }

  const steps = await readSteps(db, run.tenant_id, run.run_id);
  const evidence = await readEvidence(db, run.tenant_id, run.run_id);
  const stepRow = steps.find((candidate) => candidate.step_id === stepId);
  if (!stepRow) return respond({ error: "activation_step_unknown", stepId }, 404, corsOrigin);

  const body = asRecord(await request.json().catch(() => null));
  const now = (deps.now ?? (() => new Date().toISOString()))();
  const newId = deps.newId ?? (() => crypto.randomUUID());
  const attempt = stepRow.attempt + 1;

  await updateStep(db, run, stepId, {
    status: "in_progress",
    attempt,
    detail: stepRow.detail,
    startedAt: now,
  });

  let outcome: StepOutcome;
  try {
    outcome = await executeStep(stepId, { run, steps, evidence, body, deps, scope });
  } catch {
    outcome = failed("The step failed before it could report a result.", "activation_step_error");
  }

  if (outcome.evidence && outcome.evidence.length > 0) {
    await writeEvidence(db, run, stepId, outcome.evidence, now, newId);
  }

  if (outcome.status === "succeeded") {
    const following = nextStepId(stepId);
    const runStatus: ActivationRunStatus = following ? "in_progress" : "ready";
    await updateStep(db, run, stepId, {
      status: "succeeded",
      attempt,
      detail: outcome.detail,
      failureCode: null,
      failureMessage: null,
      finishedAt: now,
    });
    await updateRun(db, run, {
      status: runStatus,
      currentStep: following ?? stepId,
      planHash: outcome.patch?.planHash ?? null,
      configVersion: outcome.patch?.configVersion ?? null,
      failureCode: null,
      failureMessage: null,
      completedAt: following ? null : now,
      updatedAt: now,
    });
  } else {
    const runStatus: ActivationRunStatus =
      outcome.status === "awaiting_input"
        ? "awaiting_input"
        : outcome.status === "blocked"
          ? "blocked"
          : "failed";
    await updateStep(db, run, stepId, {
      status: outcome.status,
      attempt,
      detail: outcome.detail,
      failureCode: outcome.status === "awaiting_input" ? null : outcome.code,
      failureMessage: outcome.status === "awaiting_input" ? null : outcome.detail,
      finishedAt: now,
    });
    await updateRun(db, run, {
      status: runStatus,
      // The run stays on the step that did not close, so resume re-enters here.
      currentStep: stepId,
      failureCode: outcome.status === "awaiting_input" ? null : outcome.code,
      failureMessage: outcome.status === "awaiting_input" ? null : outcome.detail,
      updatedAt: now,
    });
  }

  const [freshRun, freshSteps, freshEvidence] = await Promise.all([
    readRun(db, run.tenant_id, run.run_id),
    readSteps(db, run.tenant_id, run.run_id),
    readEvidence(db, run.tenant_id, run.run_id),
  ]);
  return respond(
    { run: toRunView(freshRun ?? run, freshSteps, freshEvidence) },
    outcome.status === "succeeded" ? 200 : 409,
    corsOrigin
  );
}

async function resumeRun(
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  runId: string,
  corsOrigin: string
): Promise<Response> {
  if (!canWriteActivation(scope.membershipRole)) {
    return respond({ error: "activation_forbidden" }, 403, corsOrigin);
  }
  const db = deps.db;
  if (!db) return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);

  const run = await readRun(db, scope.tenantId as string, runId);
  if (!run) return respond({ error: "activation_run_not_found" }, 404, corsOrigin);
  if (!isAdvanceableRun(run.status)) {
    return respond({ error: "activation_run_closed", status: run.status }, 409, corsOrigin);
  }

  const steps = await readSteps(db, run.tenant_id, run.run_id);
  const firstOpen = ACTIVATION_STEP_IDS.find((id) => {
    const row = steps.find((candidate) => candidate.step_id === id);
    return !row || !isClosedStep(row.status);
  });
  if (!firstOpen) {
    return respond({ error: "activation_run_closed", status: run.status }, 409, corsOrigin);
  }

  const now = (deps.now ?? (() => new Date().toISOString()))();
  await updateRun(db, run, {
    status: "in_progress",
    currentStep: firstOpen,
    failureCode: null,
    failureMessage: null,
    updatedAt: now,
  });

  const [freshRun, freshSteps, freshEvidence] = await Promise.all([
    readRun(db, run.tenant_id, run.run_id),
    readSteps(db, run.tenant_id, run.run_id),
    readEvidence(db, run.tenant_id, run.run_id),
  ]);
  return respond({ run: toRunView(freshRun ?? run, freshSteps, freshEvidence) }, 200, corsOrigin);
}

async function rollbackRun(
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  runId: string,
  corsOrigin: string
): Promise<Response> {
  if (!canWriteActivation(scope.membershipRole)) {
    return respond({ error: "activation_forbidden" }, 403, corsOrigin);
  }
  const db = deps.db;
  if (!db) return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);

  const run = await readRun(db, scope.tenantId as string, runId);
  if (!run) return respond({ error: "activation_run_not_found" }, 404, corsOrigin);
  if (run.status === "rolled_back") {
    return respond({ error: "activation_run_closed", status: run.status }, 409, corsOrigin);
  }

  const steps = await readSteps(db, run.tenant_id, run.run_id);
  const now = (deps.now ?? (() => new Date().toISOString()))();
  const newId = deps.newId ?? (() => crypto.randomUUID());

  // Reverse order: the last thing that closed is the first thing undone.
  const completed = [...steps]
    .filter((step) => step.status === "succeeded")
    .sort((a, b) => b.ordinal - a.ordinal);

  for (const step of completed) {
    await updateStep(db, run, step.step_id, {
      status: "rolled_back",
      attempt: step.attempt,
      detail: `Rolled back at ${now}.`,
      failureCode: null,
      failureMessage: null,
      finishedAt: now,
    });
    await writeEvidence(
      db,
      run,
      step.step_id,
      [
        {
          kind: "rollback",
          source: "operator",
          payload: { stepId: step.step_id, previousStatus: step.status, rolledBackAt: now },
        },
      ],
      now,
      newId
    );
  }

  // The versioned configuration is append-only, so rollback supersedes the
  // intent rather than deleting a version. Projections must be invalidated so
  // nothing keeps serving the rolled-back configuration.
  const invalidation = await deps
    .invalidateProjections({
      tenantId: run.tenant_id,
      workspaceId: run.workspace_id,
      configSha: run.plan_hash,
    })
    .catch(() => ({ ok: false as const, reason: "invalidation_failed" }));

  await writeEvidence(
    db,
    run,
    run.current_step,
    [
      {
        kind: "rollback_invalidation",
        source: "context_fetch",
        payload: invalidation.ok
          ? { ok: true, keys: invalidation.keys }
          : { ok: false, reason: invalidation.reason },
      },
    ],
    now,
    newId
  );

  await updateRun(db, run, {
    status: "rolled_back",
    currentStep: run.current_step,
    failureCode: null,
    failureMessage: null,
    completedAt: now,
    updatedAt: now,
  });

  const [freshRun, freshSteps, freshEvidence] = await Promise.all([
    readRun(db, run.tenant_id, run.run_id),
    readSteps(db, run.tenant_id, run.run_id),
    readEvidence(db, run.tenant_id, run.run_id),
  ]);
  return respond({ run: toRunView(freshRun ?? run, freshSteps, freshEvidence) }, 200, corsOrigin);
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

const RUNS_PATH = "/api/v1/activation/runs";

export async function handleActivationRunRequest(
  request: Request,
  scope: ActivationRunScope,
  deps: ActivationRunDeps,
  corsOrigin: string
): Promise<Response> {
  if (!scope.tenantId) return respond({ error: "tenant_required" }, 409, corsOrigin);
  if (!canReadActivation(scope.membershipRole)) {
    return respond({ error: "activation_forbidden" }, 403, corsOrigin);
  }

  const path = new URL(request.url).pathname;
  const rest = path.slice(RUNS_PATH.length).replace(/^\/+|\/+$/g, "");
  const segments = rest.length > 0 ? rest.split("/") : [];

  try {
    if (segments.length === 0) {
      if (request.method === "GET") return await listRuns(request, scope, deps, corsOrigin);
      if (request.method === "POST") return await startRun(request, scope, deps, corsOrigin);
      return respond({ error: "method_not_allowed" }, 405, corsOrigin);
    }

    const [runId, action, stepId] = segments;

    if (segments.length === 1) {
      if (request.method !== "GET") return respond({ error: "method_not_allowed" }, 405, corsOrigin);
      return await getRun(scope, deps, runId, corsOrigin);
    }

    if (request.method !== "POST") return respond({ error: "method_not_allowed" }, 405, corsOrigin);

    if (action === "steps" && stepId) {
      return await executeRunStep(request, scope, deps, runId, stepId, corsOrigin);
    }
    if (action === "resume" && segments.length === 2) {
      return await resumeRun(scope, deps, runId, corsOrigin);
    }
    if (action === "rollback" && segments.length === 2) {
      return await rollbackRun(scope, deps, runId, corsOrigin);
    }
    return respond({ error: "activation_route_unknown" }, 404, corsOrigin);
  } catch {
    return respond({ error: "activation_store_unavailable", retryable: true }, 503, corsOrigin);
  }
}
