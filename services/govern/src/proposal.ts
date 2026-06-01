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

function getDomainForType(type: string): "decide" | "build" | "grow" | "run" | "cross" {
  const t = type.toLowerCase();
  if (
    ["okr", "strategic_objective", "business_context", "kpi", "decision", "commitment"].includes(t)
  ) {
    return "decide";
  }
  if (["task", "workflow", "document", "blocker", "calendar_event"].includes(t)) {
    return "build";
  }
  if (["account", "contact", "opportunity", "ticket", "renewal", "risk"].includes(t)) {
    return "grow";
  }
  if (["ops_metric", "ops_metrics"].includes(t)) {
    return "run";
  }
  return "cross";
}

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

// ─── Triage Bot Proposal Scoring Pipeline ────────────────────────────────────

export async function scoreProposal(
  db: any,
  proposal: Proposal
): Promise<{
  score: number;
  breakdown: Record<string, number>;
  decision: "auto_approved" | "pending_review" | "rejected";
  reasoning: string;
}> {
  // 1. Evidence Quality (0.30)
  let evidenceScore = 0.5; // Base score
  if (proposal.evidence_count > 0) {
    evidenceScore += Math.min(0.5, proposal.evidence_count * 0.1);
  }
  // Verify originating entity exists in D1
  if (proposal.originating_entity_id && proposal.originating_entity_type) {
    const domain = getDomainForType(proposal.originating_entity_type);
    const tableName = `${domain}_data`;
    try {
      const exists = await db
        .prepare(`SELECT 1 FROM ${tableName} WHERE id = ? LIMIT 1`)
        .bind(proposal.originating_entity_id)
        .first();
      if (exists) {
        evidenceScore += 0.2;
      }
    } catch {}
  }
  evidenceScore = Math.min(1.0, Math.max(0.0, evidenceScore));

  // 2. Category Fit (0.20)
  const CORE_TRAITS = new Set([
    "churn_risk",
    "commitment_breach",
    "engagement_drop",
    "adoption_milestone",
    "sla_warning",
    "escalation",
    "health_decline",
    "executive_change",
    "technical_debt",
    "api_error_spike",
    "payment_overdue",
    "upsell_opportunity",
    "qbr_scheduled",
    "onboarding_blocker",
    "contract_expiry",
    "sentiment_negative",
    "feature_request",
    "data_anomaly",
  ]);
  let categoryScore = 0.5; // Base category fit
  const signalCat = proposal.originating_signal?.signal_category;
  if (signalCat) {
    const catLower = signalCat.toLowerCase();
    if (CORE_TRAITS.has(catLower)) {
      categoryScore = 1.0;
    } else {
      for (const trait of CORE_TRAITS) {
        if (catLower.includes(trait) || trait.includes(catLower)) {
          categoryScore = 0.8;
          break;
        }
      }
    }
  }

  // 3. Novelty (0.20)
  let noveltyScore = 1.0;
  try {
    const recentGov = await db
      .prepare(
        "SELECT proposal_data FROM governance_data WHERE type = 'approval' ORDER BY created_at DESC LIMIT 10"
      )
      .all();
    const currentText = (
      (proposal.action_description || "") +
      " " +
      (proposal.reasoning_summary || "")
    ).toLowerCase();
    const currentTokens = new Set(currentText.split(/[^a-z0-9]+/).filter((t) => t.length > 3));

    let maxOverlapPct = 0;
    if (recentGov.results && recentGov.results.length > 0 && currentTokens.size > 0) {
      for (const row of recentGov.results) {
        try {
          const pData = JSON.parse((row as any).proposal_data);
          const pText = (
            (pData.action_description || "") +
            " " +
            (pData.reasoning_summary || "")
          ).toLowerCase();
          const tokens = pText.split(/[^a-z0-9]+/).filter((t: string) => t.length > 3);
          if (tokens.length === 0) continue;
          let intersection = 0;
          for (const t of tokens) {
            if (currentTokens.has(t)) intersection++;
          }
          const overlap = intersection / Math.min(tokens.length, currentTokens.size);
          if (overlap > maxOverlapPct) maxOverlapPct = overlap;
        } catch {}
      }
    }
    noveltyScore = 1.0 - maxOverlapPct;
  } catch {}
  noveltyScore = Math.min(1.0, Math.max(0.0, noveltyScore));

  // 4. Specificity (0.15)
  let specificityScore = 1.0;
  const descText = (
    (proposal.action_description || "") +
    " " +
    (proposal.reasoning_summary || "")
  ).toLowerCase();
  const words = descText.split(/\s+/).filter((w) => w.length > 0);

  let wordCountFactor = 1.0;
  if (words.length < 5) wordCountFactor = 0.1;
  else if (words.length < 15) wordCountFactor = 0.5;
  else if (words.length < 30) wordCountFactor = 0.8;

  const vagueWords = [
    "something",
    "stuff",
    "process",
    "issues",
    "things",
    "someone",
    "system",
    "action",
    "somewhere",
    "somebody",
  ];
  let vagueCount = 0;
  for (const word of vagueWords) {
    const regex = new RegExp(`\\b${word}\\b`, "g");
    const matches = descText.match(regex);
    if (matches) vagueCount += matches.length;
  }
  specificityScore = Math.min(1.0, Math.max(0.0, wordCountFactor - vagueCount * 0.1));

  // 5. Entity Linkage (0.15)
  let linkageScore = 0.5; // Base linkage
  let verifiedCount = 0;
  let totalCount = 0;

  if (proposal.originating_entity_id && proposal.originating_entity_type) {
    totalCount++;
    const domain = getDomainForType(proposal.originating_entity_type);
    const tableName = `${domain}_data`;
    try {
      const exists = await db
        .prepare(`SELECT 1 FROM ${tableName} WHERE id = ? LIMIT 1`)
        .bind(proposal.originating_entity_id)
        .first();
      if (exists) verifiedCount++;
    } catch {}
  }
  if (proposal.action_target?.entity_id && proposal.action_target?.entity_type) {
    totalCount++;
    const domain = getDomainForType(proposal.action_target.entity_type);
    const tableName = `${domain}_data`;
    try {
      const exists = await db
        .prepare(`SELECT 1 FROM ${tableName} WHERE id = ? LIMIT 1`)
        .bind(proposal.action_target.entity_id)
        .first();
      if (exists) verifiedCount++;
    } catch {}
  }
  if (totalCount > 0) {
    linkageScore = verifiedCount / totalCount;
  }
  linkageScore = Math.min(1.0, Math.max(0.0, linkageScore));

  // Weighted total
  const score =
    evidenceScore * 0.3 +
    categoryScore * 0.2 +
    noveltyScore * 0.2 +
    specificityScore * 0.15 +
    linkageScore * 0.15;

  let decision: "auto_approved" | "pending_review" | "rejected" = "pending_review";
  let reasoning = "Stages for manual human-in-the-loop review.";
  if (score >= 0.85) {
    decision = "auto_approved";
    reasoning = "Auto-approved due to high evidence confidence and specificity.";
  } else if (score < 0.6) {
    decision = "rejected";
    reasoning = "Auto-rejected due to low specificity, novelty or evidence support.";
  }

  return {
    score,
    breakdown: {
      evidence_quality: evidenceScore,
      category_fit: categoryScore,
      novelty: noveltyScore,
      specificity: specificityScore,
      entity_linkage: linkageScore,
    },
    decision,
    reasoning,
  };
}

// Helper to update a proposal's record inside D1 governance_data
async function saveProposal(db: any, proposal: Proposal): Promise<void> {
  const now = new Date().toISOString();
  const record = serializeForD1(proposal);
  const proposalDataStr = JSON.stringify(record);

  await db
    .prepare(
      `UPDATE governance_data
       SET status = ?, proposal_data = ?, decided_by = ?, decided_at = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      proposal.status,
      proposalDataStr,
      proposal.reviewed_by || null,
      proposal.reviewed_at || null,
      now,
      proposal.id
    )
    .run();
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

  const draftProposal: Proposal = {
    id,
    tenant_id: input.tenant_id,
    status: "draft",
    governance_level,
    originating_entity_id: input.originating_entity_id,
    originating_entity_type: input.originating_entity_type,
    originating_signal: input.originating_signal,
    lineage_id,
    parent_proposal_id: input.parent_proposal_id ?? undefined,
    action_type: input.action_type,
    action_target: input.action_target,
    action_parameters: input.action_parameters,
    action_description: input.action_description,
    confidence: input.confidence,
    reasoning_summary: input.reasoning_summary,
    evidence_count: input.evidence_count ?? 0,
    ops_priority,
    ops_surface,
    review_deadline: input.review_deadline ?? undefined,
    created_at: now,
    updated_at: now,
  };

  // Run the scoring pipeline
  const scoreResult = await scoreProposal(db, draftProposal);

  // Set status and governance level based on scoring result
  let finalStatus: ProposalStatus = "pending_review";
  let finalGovLevel = governance_level;

  if (scoreResult.decision === "auto_approved") {
    finalStatus = "approved";
    finalGovLevel = "auto";
  } else if (scoreResult.decision === "rejected") {
    finalStatus = "rejected";
  } else {
    finalStatus = "pending_review";
    finalGovLevel = "manual";
  }

  const updatedDraft = {
    ...draftProposal,
    status: finalStatus,
    governance_level: finalGovLevel,
    review_notes:
      finalStatus === "rejected" ? `Auto-rejected: ${scoreResult.reasoning}` : undefined,
  };

  const record = serializeForD1(updatedDraft);
  const proposalDataStr = JSON.stringify(record);

  // Write to governance_data D1 table
  await db
    .prepare(
      `INSERT INTO governance_data (id, type, proposal_type, proposal_data, status, proposed_by, proposed_at, urgency, score, score_breakdown, created_at, updated_at)
       VALUES (?1, 'approval', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
    )
    .bind(
      id,
      input.action_type || "memory_proposal",
      proposalDataStr,
      finalStatus,
      "system-twin",
      now,
      ops_priority,
      scoreResult.score.toFixed(2),
      JSON.stringify(scoreResult.breakdown),
      now,
      now
    )
    .run();

  const finalProposal = deserializeProposal(record);

  // Trigger Operator execution asynchronously if auto-approved
  if (finalStatus === "approved") {
    try {
      await executeAction(env, finalProposal);
    } catch (err: any) {
      console.error(`Failed to execute auto-approved proposal ${id}: ${err.message}`);
    }
  }

  return finalProposal;
}

// ─── Get Proposal ─────────────────────────────────────────────────────────────

export async function getProposal(
  env: Env,
  _tenant_id: string,
  proposal_id: string
): Promise<Proposal | null> {
  const db = env.D1;
  const row = await db
    .prepare("SELECT proposal_data FROM governance_data WHERE id = ? AND type = 'approval'")
    .bind(proposal_id)
    .first<{ proposal_data: string }>();

  if (!row) return null;

  try {
    const record = JSON.parse(row.proposal_data);
    return deserializeProposal(record);
  } catch {
    return null;
  }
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

  // Build dynamic SQL for status IN clause on governance_data
  const conditions: string[] = [
    "type = 'approval'",
    "json_extract(proposal_data, '$.tenant_id') = ?",
  ];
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
    conditions.push("json_extract(proposal_data, '$.ops_surface') = ?");
    params.push(filters.ops_surface);
  }

  if (filters.entity_type) {
    conditions.push("json_extract(proposal_data, '$.originating_entity_type') = ?");
    params.push(filters.entity_type);
  }

  const whereClause = conditions.join(" AND ");
  const sql = `SELECT proposal_data FROM governance_data WHERE ${whereClause}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const result = await db
    .prepare(sql)
    .bind(...params)
    .all();
  return (result.results || [])
    .map((row: any) => {
      const record = JSON.parse(row.proposal_data);
      return deserializeProposal(record);
    })
    .map(toOpsProjection);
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
  const updatedProposal = {
    ...proposal,
    status: "approved" as ProposalStatus,
    reviewed_by,
    reviewed_at: now,
    review_notes,
  };

  await saveProposal(env.D1, updatedProposal);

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

  // Trigger Operator Execution handoff asynchronously
  try {
    await executeAction(env, updatedProposal);
  } catch (err: any) {
    console.error(`Failed to execute approved proposal ${proposal_id}: ${err.message}`);
  }

  return updatedProposal;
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
  const updatedProposal = {
    ...proposal,
    status: "rejected" as ProposalStatus,
    reviewed_by,
    reviewed_at: now,
    review_notes,
  };

  await saveProposal(env.D1, updatedProposal);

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

  await writebackContinuity(env, updatedProposal, "rejected");
  return updatedProposal;
}

// ─── Operator Handoff & Action Execution ─────────────────────────────────────

export async function executeAction(env: Env, proposal: Proposal): Promise<void> {
  const db = env.D1;
  const now = new Date().toISOString();

  // Mark as executing
  await markProposalExecuting(env, proposal.tenant_id, proposal.id, "operator");

  try {
    let externalResultId: string | undefined = undefined;
    let outcomeSummary = "Action executed successfully.";

    // Classify Action
    const actionType = proposal.action_type;
    const targetType = proposal.action_target?.entity_type || "task";
    const domain = getDomainForType(targetType);
    const tableName = `${domain}_data`;

    if (actionType === "create_task" || actionType === "create_record") {
      // Create Entity path
      const entityId = proposal.action_target?.entity_id || crypto.randomUUID();
      const name = proposal.action_description || `Generated ${targetType}`;
      const rawData = {
        id: entityId,
        type: targetType,
        name,
        status: "open",
        created_at: now,
        updated_at: now,
        ...proposal.action_parameters,
      };

      await db
        .prepare(
          `INSERT INTO ${tableName} (id, type, name, status, data, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
        )
        .bind(entityId, targetType, name, "open", JSON.stringify(rawData), now, now)
        .run();

      // Write to link_data
      const linkId = crypto.randomUUID();
      const sourceDomain = getDomainForType(proposal.originating_entity_type);
      await db
        .prepare(
          `INSERT INTO link_data (id, source_id, source_domain, target_id, target_domain, relationship_type, data, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
        .bind(
          linkId,
          proposal.originating_entity_id,
          sourceDomain,
          entityId,
          domain,
          "generated_by_proposal",
          JSON.stringify({ proposal_id: proposal.id }),
          now
        )
        .run();

      outcomeSummary = `Created entity of type ${targetType} with ID ${entityId} and linked to origin.`;
    } else if (actionType === "update_entity") {
      // Update Entity path
      const targetId = proposal.action_target?.entity_id;
      if (targetId) {
        const existing = await db
          .prepare(`SELECT data FROM ${tableName} WHERE id = ?`)
          .bind(targetId)
          .first<{ data: string }>();

        let mergedData = {};
        if (existing) {
          try {
            mergedData = JSON.parse(existing.data);
          } catch {}
        }

        const updatedData = {
          ...mergedData,
          ...proposal.action_parameters,
          updated_at: now,
        };

        await db
          .prepare(
            `UPDATE ${tableName}
           SET data = ?, updated_at = ?
           WHERE id = ?`
          )
          .bind(JSON.stringify(updatedData), now, targetId)
          .run();

        // Invalidate KV
        if (env.CACHE) {
          await env.CACHE.delete(`entity:${targetId}`);
        }

        outcomeSummary = `Updated entity ${targetId} inside domain ${domain}.`;
      } else {
        throw new Error("Missing action_target.entity_id for update_entity");
      }
    } else if (
      proposal.action_description.toLowerCase().includes("memory") ||
      actionType === "custom"
    ) {
      // Create Memory / learning path
      const memoryId = crypto.randomUUID();
      const category = (proposal.action_parameters?.category as string) || "decision";
      const rawData = {
        id: memoryId,
        type: "learning",
        name: proposal.action_description,
        status: "approved",
        category,
        data: JSON.stringify(proposal.action_parameters),
        created_at: now,
        updated_at: now,
      };

      await db
        .prepare(
          `INSERT INTO cross_data (id, type, name, status, category, data, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
        .bind(
          memoryId,
          "learning",
          proposal.action_description,
          "approved",
          category,
          JSON.stringify(rawData),
          now,
          now
        )
        .run();

      // Write to Supabase org_memory directly using REST endpoint
      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY) {
        try {
          const res = await fetch(`${env.SUPABASE_URL}/rest/v1/org_memory`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: env.SUPABASE_SERVICE_KEY,
              Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
              Prefer: "return=representation",
            },
            body: JSON.stringify({
              id: memoryId,
              tenant_id: proposal.tenant_id,
              category,
              content: proposal.action_description,
              governance_state: "published",
              metadata: proposal.action_parameters,
              created_at: now,
              updated_at: now,
            }),
          });
          if (!res.ok) {
            console.warn(
              `Supabase org_memory replication failed: ${res.status} - ${await res.text()}`
            );
          }
        } catch (supabaseErr: any) {
          console.warn(`Failed to replicate memory to Supabase: ${supabaseErr.message}`);
        }
      }

      outcomeSummary = `Successfully saved memory ${memoryId} in Book of Records.`;
    } else if (actionType === "schedule_call") {
      // Schedule QBR or Event path
      const eventId = crypto.randomUUID();
      const eventDate = (proposal.action_parameters?.event_date as string) || now.split("T")[0];
      const eventTime = (proposal.action_parameters?.event_time as string) || "10:00";
      const rawData = {
        id: eventId,
        type: "calendar_event",
        name: proposal.action_description,
        status: "scheduled",
        event_type: "qbr",
        event_date: eventDate,
        event_time: eventTime,
        created_at: now,
        updated_at: now,
        ...proposal.action_parameters,
      };

      await db
        .prepare(
          `INSERT INTO build_data (id, type, name, status, event_type, event_date, event_time, data, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
        )
        .bind(
          eventId,
          "calendar_event",
          proposal.action_description,
          "scheduled",
          "qbr",
          eventDate,
          eventTime,
          JSON.stringify(rawData),
          now,
          now
        )
        .run();

      const linkId = crypto.randomUUID();
      await db
        .prepare(
          `INSERT INTO link_data (id, source_id, source_domain, target_id, target_domain, relationship_type, data, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
        .bind(
          linkId,
          proposal.originating_entity_id,
          getDomainForType(proposal.originating_entity_type),
          eventId,
          "build",
          "event_scheduled_by_proposal",
          JSON.stringify({ proposal_id: proposal.id }),
          now
        )
        .run();

      outcomeSummary = `Scheduled QBR event ${eventId} in build_data and linked to origin.`;
    } else {
      // Simulating external writeback (HubSpot, Salesforce, Jira, Stripe, etc.)
      externalResultId = `ext-${crypto.randomUUID().slice(0, 8)}`;
      outcomeSummary = `Simulated writeback to external tool ${proposal.action_target?.tool || "third-party"}. Registered correlation ID.`;
    }

    // Complete the proposal!
    await completeProposal(env, proposal.tenant_id, proposal.id, {
      executed_by: "operator",
      target_tool: proposal.action_target?.tool || "spine",
      external_result_id: externalResultId,
      outcome_summary: outcomeSummary,
    });
  } catch (error: any) {
    // Fail the proposal!
    await failProposal(
      env,
      proposal.tenant_id,
      proposal.id,
      error.message || "Execution error",
      "operator"
    );
    throw error;
  }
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

  const updatedProposal = {
    ...proposal,
    status: "executing" as ProposalStatus,
    execution_result,
  };

  await saveProposal(env.D1, updatedProposal);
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

  const updatedProposal = {
    ...proposal,
    status: "completed" as ProposalStatus,
    execution_result,
    continuity_writeback: continuity,
  };

  await saveProposal(env.D1, updatedProposal);

  await writebackContinuity(env, updatedProposal, "completed");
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

  const updatedProposal = {
    ...proposal,
    status: "failed" as ProposalStatus,
    execution_result,
  };

  await saveProposal(env.D1, updatedProposal);

  await writebackContinuity(env, updatedProposal, "failed");
}

// ─── Supersede Proposal ───────────────────────────────────────────────────────

export async function supersedeProposal(
  env: Env,
  tenant_id: string,
  proposal_id: string,
  superseded_by: string
): Promise<void> {
  const proposal = await getProposal(env, tenant_id, proposal_id);
  if (!proposal) return;
  if (["completed", "rejected", "superseded"].includes(proposal.status)) return;

  const updatedProposal = {
    ...proposal,
    status: "superseded" as ProposalStatus,
    review_notes: `Superseded by proposal: ${superseded_by}`,
  };

  await saveProposal(env.D1, updatedProposal);
}

// ─── Get Lineage Chain ────────────────────────────────────────────────────────

export async function getProposalLineage(
  env: Env,
  _tenant_id: string,
  lineage_id: string
): Promise<Proposal[]> {
  const result = await env.D1.prepare(
    `SELECT proposal_data FROM governance_data
       WHERE type = 'approval' AND json_extract(proposal_data, '$.lineage_id') = ?
       ORDER BY created_at ASC`
  )
    .bind(lineage_id)
    .all();

  return (result.results || []).map((row: any) => {
    const record = JSON.parse(row.proposal_data);
    return deserializeProposal(record);
  });
}

// ─── Continuity Writeback ─────────────────────────────────────────────────────

async function writebackContinuity(
  env: Env,
  proposal: Proposal,
  outcome: "completed" | "rejected" | "failed"
): Promise<void> {
  try {
    const updated = {
      ...proposal,
      continuity_writeback: { written: false, outcome, pending_at: new Date().toISOString() },
      updated_at: new Date().toISOString(),
    };

    await saveProposal(env.D1, updated);

    console.log(
      JSON.stringify({
        ts: new Date().toISOString(),
        service: "govern",
        event: "proposal_continuity_queued",
        proposal_id: proposal.id,
        lineage_id: proposal.lineage_id,
        outcome,
      })
    );
  } catch (err: any) {
    console.warn(
      JSON.stringify({
        ts: new Date().toISOString(),
        service: "govern",
        event: "proposal_continuity_queue_failed",
        proposal_id: proposal.id,
        error: err.message,
      })
    );
  }
}
