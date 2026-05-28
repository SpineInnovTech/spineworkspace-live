/**
 * Governed Cognition Proposal — Lifecycle Engine
 *
 * ALL proposal reads/writes go through D1 (edge-local SQLite).
 * Continuity writeback to org_memory still uses Supabase REST.
 *
 * FLOW:
 *   Twin produces signal → createProposal() → Triage scores governance level
 *   → pending_review → human approves/rejects → executing → completed
 *   → continuity writeback to Spine/org_memory
 *
 * RULES:
 *   - Only Triage Bot submits proposals (status: draft → pending_review)
 *   - Only humans (or auto-policy) approve/reject
 *   - Every terminal state writes back to Spine via continuity_writeback
 *   - Superseded proposals are never deleted — lineage is immutable
 */

import type {
  Proposal,
  CreateProposalInput,
  ProposalStatus,
  ProposalGovernanceLevel,
  ProposalExecutionResult,
  ProposalContinuityWriteback,
} from "@integratewise/types";
import { canTransition, toOpsProjection } from "@integratewise/types";
import { logDecision } from "./audit";
import type { Env } from "./types";

// ─── D1 JSON helpers ──────────────────────────────────────────────────────────

function toJSON(value: any): string {
  return JSON.stringify(value);
}

function fromJSON<T>(value: string | null): T | undefined {
  if (value === null || value === undefined) return undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

function serializeForD1(record: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(record)) {
    if (value === undefined) continue;
    if (typeof value === "object" && value !== null) {
      out[key] = toJSON(value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function deserializeProposal(row: Record<string, any>): Proposal {
  return {
    ...row,
    originating_signal: fromJSON(row.originating_signal) ?? row.originating_signal,
    action_target: fromJSON(row.action_target) ?? row.action_target,
    action_parameters: fromJSON(row.action_parameters) ?? row.action_parameters,
    execution_result: fromJSON(row.execution_result),
    continuity_writeback: fromJSON(row.continuity_writeback),
  } as Proposal;
}

// ─── Governance Level Resolution ─────────────────────────────────────────────

function resolveGovernanceLevel(
  confidence: number,
  signal_severity: string,
  action_type: string
): ProposalGovernanceLevel {
  const restrictedActions = new Set([
    "archive_entity",
    "create_record",
    "update_entity",
    "trigger_workflow",
  ]);
  if (restrictedActions.has(action_type) && signal_severity === "critical") {
    return "restricted";
  }
  const safeActions = new Set(["notify", "draft_communication", "schedule_call", "request_data"]);
  if (confidence >= 0.85 && safeActions.has(action_type) && signal_severity !== "critical") {
    return "auto";
  }
  return "manual";
}

function resolveOpsPriority(signal_severity: string, confidence: number): Proposal["ops_priority"] {
  if (signal_severity === "critical") return "critical";
  if (signal_severity === "high" && confidence >= 0.8) return "high";
  if (signal_severity === "medium") return "medium";
  return "low";
}

function resolveOpsSurface(
  governance_level: ProposalGovernanceLevel,
  ops_priority: Proposal["ops_priority"]
): Proposal["ops_surface"] {
  if (governance_level === "restricted" || ops_priority === "critical") return "command_center";
  if (governance_level === "manual") return "queue";
  if (ops_priority === "high") return "tile";
  if (ops_priority === "medium") return "notification";
  return "timeline";
}

// ─── Create Proposal ─────────────────────────────────────────────────────────

export async function createProposal(env: Env, input: CreateProposalInput): Promise<Proposal> {
  const db = env.D1;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const governance_level =
    input.governance_level ??
    resolveGovernanceLevel(
      input.confidence,
      input.originating_signal.signal_severity,
      input.action_type
    );

  const ops_priority =
    input.ops_priority ??
    resolveOpsPriority(input.originating_signal.signal_severity, input.confidence);

  const ops_surface = input.ops_surface ?? resolveOpsSurface(governance_level, ops_priority);
  const lineage_id = input.lineage_id ?? crypto.randomUUID();
  const initial_status: ProposalStatus =
    governance_level === "auto" ? "approved" : "pending_review";

  const record = serializeForD1({
    id,
    tenant_id: input.tenant_id,
    status: initial_status,
    governance_level,
    originating_entity_id: input.originating_entity_id,
    originating_entity_type: input.originating_entity_type,
    originating_signal: input.originating_signal,
    lineage_id,
    parent_proposal_id: input.parent_proposal_id ?? null,
    action_type: input.action_type,
    action_target: input.action_target,
    action_parameters: input.action_parameters,
    action_description: input.action_description,
    confidence: input.confidence,
    reasoning_summary: input.reasoning_summary,
    evidence_count: input.evidence_count ?? 0,
    ops_priority,
    ops_surface,
    review_deadline: input.review_deadline ?? null,
    created_at: now,
    updated_at: now,
  });

  const columns = Object.keys(record).join(", ");
  const placeholders = Object.keys(record).map(() => "?").join(", ");

  await db
    .prepare(`INSERT INTO proposals (${columns}) VALUES (${placeholders})`)
    .bind(...Object.values(record))
    .run();

  return deserializeProposal(record);
}

// ─── Get Proposal ─────────────────────────────────────────────────────────────

export async function getProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string
): Promise<Proposal | null> {
  const db = env.D1;
  const row = await db
    .prepare("SELECT * FROM proposals WHERE id = ? AND tenant_id = ?")
    .bind(proposal_id, tenant_id)
    .first<Record<string, any>>();

  if (!row) return null;
  return deserializeProposal(row);
}

// ─── List Proposals for Ops Queue ────────────────────────────────────────────

export async function listProposalsForOps(
  env: Env,
  tenant_id: string,
  filters: {
    status?: ProposalStatus | ProposalStatus[];
    ops_surface?: Proposal["ops_surface"];
    entity_type?: string;
    limit?: number;
    offset?: number;
  } = {}
) {
  const db = env.D1;
  const limit = filters.limit ?? 50;
  const offset = filters.offset ?? 0;
  const statuses: ProposalStatus[] = filters.status
    ? Array.isArray(filters.status)
      ? filters.status
      : [filters.status]
    : ["pending_review", "approved"];

  // Build dynamic SQL for status IN clause
  const conditions: string[] = ["tenant_id = ?"];
  const params: (string | number)[] = [tenant_id];

  if (statuses.length === 1) {
    conditions.push("status = ?");
    params.push(statuses[0]);
  } else {
    const inPlaceholders = statuses.map(() => "?").join(", ");
    conditions.push(`status IN (${inPlaceholders})`);
    params.push(...statuses);
  }

  if (filters.ops_surface) {
    conditions.push("ops_surface = ?");
    params.push(filters.ops_surface);
  }

  if (filters.entity_type) {
    conditions.push("originating_entity_type = ?");
    params.push(filters.entity_type);
  }

  const whereClause = conditions.join(" AND ");
  const sql = `SELECT * FROM proposals WHERE ${whereClause}
    ORDER BY ops_priority DESC, created_at ASC
    LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const result = await db.prepare(sql).bind(...params).all();
  return (result.results || []).map(deserializeProposal).map(toOpsProjection);
}

// ─── Approve Proposal ────────────────────────────────────────────────────────

export async function approveProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  reviewed_by: string,
  review_notes: string | undefined,
  signatureKey: string
): Promise<Proposal> {
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) throw new Error(`Proposal not found: ${proposal_id}`);
  if (!canTransition(proposal.status, "approved")) {
    throw new Error(`Cannot approve proposal in status: ${proposal.status}`);
  }

  const now = new Date().toISOString();
  await env.D1
    .prepare(
      `UPDATE proposals
       SET status = ?, reviewed_by = ?, reviewed_at = ?, review_notes = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`
    )
    .bind(
      "approved",
      reviewed_by,
      now,
      review_notes ?? null,
      now,
      proposal_id,
      tenant_id
    )
    .run();

  await logDecision(
    env,
    {
      tenant_id,
      action_id: proposal_id,
      user_id: reviewed_by,
      decision: "approved",
      reason: review_notes ?? "Proposal approved",
      action_type: proposal.action_type,
      metadata: {
        proposal_id,
        lineage_id: proposal.lineage_id,
        entity_id: proposal.originating_entity_id,
        confidence: proposal.confidence,
      },
    },
    signatureKey
  );

  return { ...proposal, status: "approved", reviewed_by, reviewed_at: now, review_notes };
}

// ─── Reject Proposal ─────────────────────────────────────────────────────────

export async function rejectProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  reviewed_by: string,
  review_notes: string,
  signatureKey: string
): Promise<Proposal> {
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) throw new Error(`Proposal not found: ${proposal_id}`);
  if (!canTransition(proposal.status, "rejected")) {
    throw new Error(`Cannot reject proposal in status: ${proposal.status}`);
  }

  const now = new Date().toISOString();
  await env.D1
    .prepare(
      `UPDATE proposals
       SET status = ?, reviewed_by = ?, reviewed_at = ?, review_notes = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`
    )
    .bind("rejected", reviewed_by, now, review_notes, now, proposal_id, tenant_id)
    .run();

  await logDecision(
    env,
    {
      tenant_id,
      action_id: proposal_id,
      user_id: reviewed_by,
      decision: "rejected",
      reason: review_notes,
      action_type: proposal.action_type,
      metadata: { proposal_id, lineage_id: proposal.lineage_id },
    },
    signatureKey
  );

  await writebackContinuity(env, { ...proposal, status: "rejected" }, "rejected");
  return { ...proposal, status: "rejected", reviewed_by, reviewed_at: now, review_notes };
}

// ─── Mark Executing ───────────────────────────────────────────────────────────

export async function markProposalExecuting(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  executed_by: string
): Promise<void> {
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) throw new Error(`Proposal not found: ${proposal_id}`);
  if (!canTransition(proposal.status, "executing")) {
    throw new Error(`Cannot execute proposal in status: ${proposal.status}`);
  }

  const now = new Date().toISOString();
  const execution_result: ProposalExecutionResult = { started_at: now, executed_by };

  await env.D1
    .prepare(
      `UPDATE proposals
       SET status = ?, execution_result = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`
    )
    .bind("executing", toJSON(execution_result), now, proposal_id, tenant_id)
    .run();
}

// ─── Complete Proposal ────────────────────────────────────────────────────────

export async function completeProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  result: Omit<ProposalExecutionResult, "started_at"> & { started_at?: string }
): Promise<void> {
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) throw new Error(`Proposal not found: ${proposal_id}`);
  if (!canTransition(proposal.status, "completed")) {
    throw new Error(`Cannot complete proposal in status: ${proposal.status}`);
  }

  const now = new Date().toISOString();
  const execution_result: ProposalExecutionResult = {
    started_at: proposal.execution_result?.started_at ?? now,
    completed_at: now,
    executed_by: result.executed_by,
    target_tool: result.target_tool,
    external_result_id: result.external_result_id,
    outcome_summary: result.outcome_summary,
  };

  const continuity: ProposalContinuityWriteback = { written: false };

  await env.D1
    .prepare(
      `UPDATE proposals
       SET status = ?, execution_result = ?, continuity_writeback = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`
    )
    .bind("completed", toJSON(execution_result), toJSON(continuity), now, proposal_id, tenant_id)
    .run();

  await writebackContinuity(
    env,
    { ...proposal, status: "completed", execution_result },
    "completed"
  );
}

// ─── Fail Proposal ────────────────────────────────────────────────────────────

export async function failProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  error: string,
  executed_by: string
): Promise<void> {
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) throw new Error(`Proposal not found: ${proposal_id}`);
  if (!canTransition(proposal.status, "failed")) {
    throw new Error(`Cannot fail proposal in status: ${proposal.status}`);
  }

  const now = new Date().toISOString();
  const execution_result: ProposalExecutionResult = {
    started_at: proposal.execution_result?.started_at ?? now,
    completed_at: now,
    executed_by,
    error,
  };

  await env.D1
    .prepare(
      `UPDATE proposals
       SET status = ?, execution_result = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`
    )
    .bind("failed", toJSON(execution_result), now, proposal_id, tenant_id)
    .run();

  await writebackContinuity(env, { ...proposal, status: "failed", execution_result }, "failed");
}

// ─── Supersede Proposal ───────────────────────────────────────────────────────

export async function supersedeProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  superseded_by: string
): Promise<void> {
  const now = new Date().toISOString();
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) return;
  if (["completed", "rejected", "superseded"].includes(proposal.status)) return;

  await env.D1
    .prepare(
      `UPDATE proposals
       SET status = ?, review_notes = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`
    )
    .bind(
      "superseded",
      `Superseded by proposal: ${superseded_by}`,
      now,
      proposal_id,
      tenant_id
    )
    .run();
}

// ─── Get Lineage Chain ────────────────────────────────────────────────────────

export async function getProposalLineage(
  env: Env,
  tenant_id: string,
  lineage_id: string
): Promise<Proposal[]> {
  const result = await env.D1
    .prepare(
      `SELECT * FROM proposals
       WHERE tenant_id = ? AND lineage_id = ?
       ORDER BY created_at ASC`
    )
    .bind(tenant_id, lineage_id)
    .all();

  return (result.results || []).map(deserializeProposal);
}

// ─── Continuity Writeback ─────────────────────────────────────────────────────
// Writes terminal state to org_memory via Supabase REST.
// Called on: completed, rejected, failed.
// The pipeline service (CF MCP Worker) is the canonical credential holder,
// but govern also has SUPABASE_URL + SUPABASE_SERVICE_KEY for this purpose.

async function writebackContinuity(
  env: Env,
  proposal: Proposal,
  outcome: "completed" | "rejected" | "failed"
): Promise<void> {
  try {
    // Write to memory.org_memory — the governed institutional knowledge store
    await fetch(`${env.SUPABASE_URL}/rest/v1/org_memory`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: crypto.randomUUID(),
        tenant_id: proposal.tenant_id,
        topic: `proposal:${proposal.action_type}:${outcome}`,
        category: "decision",
        content: [
          `Proposal ${proposal.id} ${outcome}.`,
          `Action: ${proposal.action_description}`,
          `Entity: ${proposal.originating_entity_type} ${proposal.originating_entity_id}`,
          `Confidence: ${proposal.confidence}`,
          `Reasoning: ${proposal.reasoning_summary}`,
          outcome === "completed" && proposal.execution_result?.outcome_summary
            ? `Outcome: ${proposal.execution_result.outcome_summary}`
            : null,
        ]
          .filter(Boolean)
          .join("\n"),
        source_decision_id: proposal.id,
        evidence_refs: [
          {
            signal_id: proposal.originating_signal.signal_id,
            lineage_id: proposal.lineage_id,
            confidence: proposal.originating_signal.signal_confidence,
          },
        ],
        governance_state: outcome === "completed" ? "approved" : "staging",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    });

    // Mark writeback as done on the proposal
    await env.D1
      .prepare(
        `UPDATE proposals
         SET continuity_writeback = ?, updated_at = ?
         WHERE id = ? AND tenant_id = ?`
      )
      .bind(
        toJSON({ written: true, written_at: new Date().toISOString() }),
        new Date().toISOString(),
        proposal.id,
        proposal.tenant_id
      )
      .run();

    console.log(
      JSON.stringify({
        ts: new Date().toISOString(),
        service: "govern",
        event: "proposal_continuity_writeback_completed",
        proposal_id: proposal.id,
        lineage_id: proposal.lineage_id,
        outcome,
      })
    );
  } catch (err: any) {
    // Non-blocking — log and continue
    console.warn(
      JSON.stringify({
        ts: new Date().toISOString(),
        service: "govern",
        event: "proposal_continuity_writeback_failed",
        proposal_id: proposal.id,
        error: err.message,
      })
    );
  }
}
