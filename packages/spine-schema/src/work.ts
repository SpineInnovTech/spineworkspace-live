/**
 * First-Class Work & Human-AI Coordination Contract
 *
 * Implements Canon 6.1 §8 (Work as the Human-AI Coordination Object),
 * Canon 6.1 §10 (Decision and Commitment Continuity), and resolves Gap G-20:
 * "Formal Work identity and ContinuityRun execution chain are missing".
 *
 * Governing rule:
 * "No participating worker begins meaningful work without a Spine-derived
 * authorized context and Work identity."
 */

export type WorkStatus =
  | "draft"
  | "ready"
  | "in_progress"
  | "waiting_approval"
  | "waiting_input"
  | "blocked"
  | "completed"
  | "verified"
  | "cancelled";

export type WorkPriority = "urgent" | "high" | "medium" | "low";

export type HandoffState =
  | "human_holding"
  | "delegated_to_twin"
  | "delegated_to_agent"
  | "agent_proposing"
  | "human_reviewing"
  | "reconciled"
  | "completed";

export type VerificationState = "unverified" | "pending_verification" | "verified_passed" | "verified_failed";

export type ReconciliationState = "not_required" | "pending" | "reconciled" | "exception";

/**
 * Context Contract boundary attached to Work (Canon 6.1 §8)
 */
export interface WorkContextContract {
  tenant_id: string;
  workspace_id: string;
  work_id: string;
  role: string;
  department: string;
  entities_in_scope: Array<{ entity_type: string; entity_id: string }>;
  kpis_in_scope: string[];
  signals_in_scope: string[];
  allowed_capabilities: string[];
  authority_boundary: string;
  sensitivity_level: "public" | "internal" | "confidential" | "restricted";
  freshness_requirement_seconds?: number;
  snapshot_timestamp: string;
}

/**
 * Canon 6.1 §8 First-Class Work Contract (32 canonical fields)
 */
export interface Work {
  /** Durable Work identity (UUID) */
  work_id: string;
  /** Tenant boundary */
  tenant_id: string;
  /** Work categorization (e.g. "renewal_intervention", "deal_review", "incident_remediation") */
  work_type: string;
  /** Title of the coordination unit */
  title: string;
  /** Concrete business objective */
  objective: string;
  /** Current execution status */
  status: WorkStatus;
  /** Operational priority */
  priority: WorkPriority;
  /** Accountable human owner ID */
  owner_id: string;
  /** Initiator principal ID (human or system) */
  initiator: string;
  /** Human participants in this work */
  human_participants: string[];
  /** AI participants (e.g. "Twin", "CS_Specialist_Agent") */
  ai_participants: string[];
  /** Dedicated agent instance IDs assigned */
  assigned_agent_ids: string[];
  /** Related canonical entity references (e.g. ["Account:acc_123", "Opportunity:opp_456"]) */
  related_entity_ids: string[];
  /** Related KPI IDs driving this work */
  related_kpi_ids: string[];
  /** Authorized Spine context contract */
  context_contract: WorkContextContract;
  /** Authority scope describing permitted capability execution bounds */
  authority_context: string;
  /** Evidentiary records attached to this work */
  evidence_refs: string[];
  /** Governed decisions recorded during execution */
  decision_refs: string[];
  /** Commitments made or tracked within this work */
  commitment_refs: string[];
  /** Prerequisite work IDs */
  dependency_ids: string[];
  /** Active blocker work or signal IDs */
  blocker_ids: string[];
  /** Recommended next concrete action */
  next_action?: string;
  /** Work completion due timestamp (ISO-8601) */
  due_at?: string;
  /** Human-AI handoff state machine position */
  handoff_state: HandoffState;
  /** Current holder of execution responsibility */
  current_holder: string;
  /** Previous holder prior to last handoff */
  previous_holder?: string;
  /** Continuity session thread ID */
  continuity_thread_id?: string;
  /** Governed proposals produced */
  proposal_refs: string[];
  /** Hermes execution plan references */
  execution_plan_refs: string[];
  /** Re-ingested outcome event references */
  outcome_refs: string[];
  /** Post-execution verification state */
  verification_state: VerificationState;
  /** Canonical state reconciliation state */
  reconciliation_state: ReconciliationState;
  /** Timestamp when context snapshot was last refreshed (ISO-8601) */
  last_context_at: string;
  /** Timestamp of last update (ISO-8601) */
  updated_at: string;
}

/**
 * Canon 6.1 §10 Decision Contract
 */
export interface Decision {
  decision_id: string;
  title: string;
  question: string;
  decision: string;
  rationale: string;
  alternatives: string[];
  decided_by: string;
  authority_basis: string;
  decided_at: string;
  effective_at: string;
  affected_entity_ids: string[];
  evidence_refs: string[];
  work_id: string;
  supersedes_decision_id?: string;
  status: "active" | "superseded" | "revoked";
}

/**
 * Canon 6.1 §10 Commitment Contract
 */
export interface Commitment {
  commitment_id: string;
  statement: string;
  committed_by: string;
  committed_to: string;
  due_at: string;
  status: "pending" | "fulfilled" | "breached" | "waived";
  related_entity_ids: string[];
  source_interaction_id?: string;
  evidence_refs: string[];
  owner_id: string;
  fulfillment_at?: string;
  verification_state: VerificationState;
}
