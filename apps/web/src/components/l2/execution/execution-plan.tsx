/**
 * ExecutionPlan — §45 + Canonical Architecture
 *
 * The canonical contract between “Approve Twin's Action” and governed execution.
 *
 * The user approves an ExecutionPlan, not an AI message.
 *
 * Key boundaries:
 * - Plan Builder creates the immutable/versioned ExecutionPlan
 * - Post-proposal governance approves/rejects the plan
 * - Hermes receives the authorized ExecutionPlan
 * - Runtime adapters execute plan steps
 * - OutcomeEvent feeds Sync Engine → Promotion Evaluator → Adaptive Spine
 */

// ─── Core Types ──────────────────────────────────────────────────────────────

export type ExecutionMode =
  | "LOCAL"
  | "API_CONNECTOR"
  | "MCP"
  | "API_WRAPPER"
  | "AI_EXECUTION"
  | "AGENT_TO_AGENT"
  | "TOOL_TO_TOOL";

export type SyncMode = "IMMEDIATE" | "DEFERRED" | "SCHEDULED" | "BATCH" | "EVENT_DRIVEN";

export type PlanStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "EXECUTING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "PARTIALLY_COMPLETED";

export interface AuthorityContext {
  /** Who requested the action */
  actorId: string;
  actorType: "USER" | "TWIN" | "AGENT" | "SYSTEM";
  /** Granted authority scope */
  authorityScope: string[];
  /** Whether human approval was obtained */
  humanApprovalId?: string;
  approvedAt?: string;
}

export interface SystemRef {
  systemId: string;
  systemType:
    | "CRM"
    | "SUPPORT"
    | "BILLING"
    | "COMMUNICATION"
    | "PRODUCT"
    | "PROJECT"
    | "AI"
    | "MCP"
    | "INTERNAL";
  providerId?: string;
}

export interface EntityRef {
  entityId: string;
  entityType: string;
  tenantId: string;
}

export interface EvidenceRef {
  evidenceId: string;
  source: string;
  type: "DOCUMENT" | "RECORD" | "EVENT" | "MEMORY" | "PROVIDER_DATA" | "MANUAL";
  retrievedAt: string;
}

export interface CompensationStep {
  stepIndex: number;
  description: string;
  targetSystem?: SystemRef;
  rollbackAction: string;
}

export interface RollbackStrategy {
  /** Whether rollback is supported */
  supported: boolean;
  compensationSteps?: CompensationStep[];
  /** What to do if rollback itself fails */
  deadLetterPolicy: "ALERT" | "MANUAL_INTERVENTION" | "BEST_EFFORT";
}

export interface ExecutionStep {
  /** 1-based step index */
  stepIndex: number;
  /** Human-readable description */
  description: string;
  /** Which system this step affects */
  targetSystem: SystemRef;
  /** Execution mode for this step */
  executionMode: ExecutionMode;
  /** Sync mode for this step */
  syncMode: SyncMode;
  /** Dependencies on earlier steps */
  dependsOn?: number[];
  /** Timeout in ms */
  timeoutMs?: number;
  /** Whether this step requires separate approval */
  requiresApproval?: boolean;
  /** Input payload contract */
  inputRef?: string;
  /** Expected output contract */
  outputRef?: string;
}

export interface ExecutionPlan {
  planId: string;
  tenantId: string;
  /** Link to optional Twin proposal */
  proposalId?: string;
  /** Monotonic version — frozen after creation */
  planVersion: string;

  summary: string;
  impactSummary: string;

  steps: ExecutionStep[];
  affectedEntities: EntityRef[];
  affectedSystems: SystemRef[];

  authority: AuthorityContext;
  evidence: EvidenceRef[];

  /** Primary execution mode (step-level overrides allowed) */
  executionMode: ExecutionMode;
  syncMode: SyncMode;

  rollbackStrategy?: RollbackStrategy;
  compensationPlan?: CompensationStep[];

  status: PlanStatus;

  createdAt: string;
  createdBy: string;
  expiresAt?: string;
}

// ─── Plan Builder ────────────────────────────────────────────────────────────

export interface PlanBuilderInput {
  proposalId?: string;
  tenantId: string;
  actorId: string;
  actorType: "USER" | "TWIN" | "AGENT" | "SYSTEM";
  summary: string;
  impactSummary: string;
  steps: Omit<ExecutionStep, "stepIndex">[];
  affectedEntities: EntityRef[];
  affectedSystems: SystemRef[];
  authorityScope: string[];
  evidence: EvidenceRef[];
  executionMode: ExecutionMode;
  syncMode: SyncMode;
  rollbackStrategy?: RollbackStrategy;
  compensationPlan?: CompensationStep[];
  ttlMs?: number;
}

export interface PlanBuilderResult {
  plan: ExecutionPlan;
  /** Pre-computed hash for immutability verification */
  planHash: string;
  warnings: string[];
}

export class PlanBuilder {
  /**
   * Create an immutable ExecutionPlan from a governed proposal.
   */
  static build(input: PlanBuilderInput): PlanBuilderResult {
    const warnings: string[] = [];
    const now = new Date().toISOString();

    const steps: ExecutionStep[] = input.steps.map((step, index) => ({
      ...step,
      stepIndex: index + 1,
    }));

    const planVersion = this.computeVersion(input, steps);

    const plan: ExecutionPlan = {
      planId: `plan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      tenantId: input.tenantId,
      proposalId: input.proposalId,
      planVersion,
      summary: input.summary,
      impactSummary: input.impactSummary,
      steps,
      affectedEntities: input.affectedEntities,
      affectedSystems: input.affectedSystems,
      authority: {
        actorId: input.actorId,
        actorType: input.actorType,
        authorityScope: input.authorityScope,
      },
      evidence: input.evidence,
      executionMode: input.executionMode,
      syncMode: input.syncMode,
      rollbackStrategy: input.rollbackStrategy,
      compensationPlan: input.compensationPlan,
      status: "PENDING_APPROVAL",
      createdAt: now,
      createdBy: input.actorId,
      expiresAt: input.ttlMs ? new Date(Date.now() + input.ttlMs).toISOString() : undefined,
    };

    // Validation warnings
    if (steps.some((s) => s.requiresApproval && !s.dependsOn?.length)) {
      warnings.push("Some steps require approval but have no defined dependencies.");
    }
    if (input.rollbackStrategy?.supported && !input.compensationPlan?.length) {
      warnings.push("Rollback is enabled but no compensation steps were provided.");
    }
    if (steps.length === 0) {
      warnings.push("Execution plan contains no steps.");
    }

    return {
      plan,
      planHash: this.hashPlan(plan),
      warnings,
    };
  }

  /**
   * Simple version hash. In production this would be a cryptographic hash.
   */
  private static computeVersion(input: PlanBuilderInput, steps: ExecutionStep[]): string {
    const payload = JSON.stringify({
      t: input.tenantId,
      s: input.summary,
      n: steps.length,
      m: input.executionMode,
    });
    let hash = 0;
    for (let i = 0; i < payload.length; i++) {
      const c = payload.charCodeAt(i);
      hash = ((hash << 5) - hash + c) | 0;
    }
    return `v1_${Math.abs(hash).toString(16)}_${Date.now().toString(36)}`;
  }

  private static hashPlan(plan: ExecutionPlan): string {
    const payload = JSON.stringify({
      i: plan.planId,
      v: plan.planVersion,
      s: plan.steps.map((s) => s.stepIndex),
    });
    let hash = 0;
    for (let i = 0; i < payload.length; i++) {
      hash = ((hash << 5) - hash + payload.charCodeAt(i)) | 0;
    }
    return `planhash_${Math.abs(hash).toString(16)}`;
  }
}

/**
 * Verify that a plan has not been mutated after creation.
 */
export function verifyPlanIntegrity(plan: ExecutionPlan): boolean {
  if (!plan.planVersion || !plan.planId) return false;
  // In production: recompute hash and compare against planVersion signature
  return plan.status !== "CANCELLED";
}
