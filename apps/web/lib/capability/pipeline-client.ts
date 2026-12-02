/**
 * Pipeline Canonical Writer Client
 * 
 * Routes Workbench mutations through Pipeline's canonical writers
 * to enforce revision fence (migration 110) and single-writer ownership.
 */

import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export interface PipelineWorkRecord {
  work_id: string;
  tenant_id: string;
  workspace_id?: string;
  work_type: string;
  title: string;
  objective: string;
  status?: string;
  priority?: string;
  owner_id: string;
  initiator: string;
  human_participants?: string[];
  ai_participants?: string[];
  assigned_agent_ids?: string[];
  related_entity_ids?: string[];
  related_kpi_ids?: string[];
  context_contract?: Record<string, unknown>;
  authority_context?: string;
  evidence_refs?: string[];
  decision_refs?: string[];
  commitment_refs?: string[];
  dependency_ids?: string[];
  blocker_ids?: string[];
  handoff_state?: string;
  current_holder: string;
  previous_holder?: string;
  continuity_thread_id?: string;
  proposal_refs?: string[];
  execution_plan_refs?: string[];
  outcome_refs?: string[];
  verification_state?: string;
  reconciliation_state?: string;
  next_action?: string;
  due_at?: string;
  last_context_at?: string;
  metadata?: Record<string, unknown>;
  resolves_signal_id?: string;
}

export interface PipelineContinuityRun {
  run_id: string;
  tenant_id: string;
  work_id: string;
  current_stage?: string;
  status?: string;
  trace_id: string;
  correlation_id: string;
  causation_id?: string;
  intent_source: string;
  intent_description: string;
  context_snapshot_id?: string;
  context_assembled_at?: string;
  capability_id?: string;
  capability_version?: string;
  approval_id?: string;
  governance_decision?: string;
  governance_decided_at?: string;
  execution_id?: string;
  execution_started_at?: string;
  execution_completed_at?: string;
  execution_route?: string;
  outcome_event_id?: string;
  outcome_observed_at?: string;
  outcome_summary?: string;
  verification_id?: string;
  verification_state?: string;
  verified_at?: string;
  expected_vs_actual?: Record<string, unknown>;
  reconciliation_id?: string;
  reconciliation_state?: string;
  reconciled_at?: string;
  canonical_refresh_at?: string;
  projection_invalidated_at?: string;
  stage_history?: Array<{
    stage: string;
    entered_at: string;
    exited_at?: string;
    actor: string;
    outcome?: string;
    metadata?: Record<string, unknown>;
  }>;
  metadata?: Record<string, unknown>;
}

export interface PipelineDecisionRecord {
  decision_id: string;
  tenant_id: string;
  title: string;
  question: string;
  decision: string;
  rationale: string;
  alternatives?: string[];
  decided_by: string;
  authority_basis?: string;
  decided_at: string;
  effective_at?: string;
  affected_entity_ids?: string[];
  evidence_refs?: string[];
  work_id?: string;
  supersedes_decision_id?: string;
  status?: string;
  metadata?: Record<string, unknown>;
}

export interface PipelineWriteResult {
  success: boolean;
  record_type: "work" | "decision" | "continuity_run";
  record_id: string;
  neon_written: boolean;
  retry_persisted?: boolean;
  superseded?: boolean;
  error?: string;
}

/**
 * Call Pipeline canonical writer via Gateway service binding.
 * The Gateway routes /api/v1/pipeline/* to the PIPELINE service.
 */
async function callPipelineCanonicalWriter(
  tenantId: string,
  recordType: "work" | "decision" | "continuity_run",
  record: PipelineWorkRecord | PipelineDecisionRecord | PipelineContinuityRun
): Promise<PipelineWriteResult> {
  const fetcher = await resolveGatewayFetcher();
  const origin = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();
  
  const endpointMap: Record<string, string> = {
    work: "/api/v1/pipeline/v1/spine/work",
    decision: "/api/v1/pipeline/v1/spine/decision",
    continuity_run: "/api/v1/pipeline/v1/spine/continuity-run",
  };
  
  const endpoint = endpointMap[recordType];
  if (!endpoint) {
    throw new Error(`Unknown record type: ${recordType}`);
  }
  
  const response = await fetcher(`${origin}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": tenantId,
    },
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(30_000),
  });
  
  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Pipeline canonical write failed (${response.status}): ${errorText.slice(0, 500)}`);
  }
  
  return response.json() as Promise<PipelineWriteResult>;
}

/**
 * Write a Work record through Pipeline's canonical writer.
 * Enforces revision fence (migration 110).
 */
export async function writeWorkRecordViaPipeline(
  record: PipelineWorkRecord
): Promise<PipelineWriteResult> {
  return callPipelineCanonicalWriter(record.tenant_id, "work", record);
}

/**
 * Write a Decision record (execution plan, governance decision, reconciliation)
 * through Pipeline's canonical DecisionCanonicalWriter (migration 110 fence).
 */
export async function writeDecisionRecordViaPipeline(
  record: PipelineDecisionRecord
): Promise<PipelineWriteResult> {
  return callPipelineCanonicalWriter(record.tenant_id, "decision", record);
}

/**
 * Write a ContinuityRun record through Pipeline's canonical writer.
 * Enforces revision fence (migration 110).
 */
export async function writeContinuityRunViaPipeline(
  record: PipelineContinuityRun
): Promise<PipelineWriteResult> {
  return callPipelineCanonicalWriter(record.tenant_id, "continuity_run", record);
}

/**
 * Advance a ContinuityRun stage through Pipeline's canonical writer.
 * Enforces revision fence (migration 110).
 */
export async function advanceContinuityRunStageViaPipeline(
  tenantId: string,
  runId: string,
  stage: string,
  actor: string,
  outcome?: string,
  metadata?: Record<string, unknown>,
  workId?: string
): Promise<boolean> {
  const fetcher = await resolveGatewayFetcher();
  const origin = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();
  
  const response = await fetcher(`${origin}/api/v1/pipeline/v1/spine/continuity-run/advance`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": tenantId,
    },
    body: JSON.stringify({
      run_id: runId,
      stage,
      actor,
      outcome,
      metadata,
      work_id: workId,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  
  if (!response.ok) {
    return false;
  }
  
  const result: unknown = await response.json();
  return (
    typeof result === "object" &&
    result !== null &&
    "success" in result &&
    result.success === true
  );
}

/**
 * Verify Work chain (KPI -> Signal -> Work) via Pipeline.
 */
export async function verifyWorkChainViaPipeline(
  tenantId: string,
  signalId: string
): Promise<boolean> {
  const fetcher = await resolveGatewayFetcher();
  const origin = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();
  
  const response = await fetcher(`${origin}/api/v1/pipeline/v1/spine/work/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": tenantId,
    },
    body: JSON.stringify({ source_signal_id: signalId }),
    signal: AbortSignal.timeout(10_000),
  });
  
  return response.ok;
}