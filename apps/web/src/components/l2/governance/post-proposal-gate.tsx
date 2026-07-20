/**
 * Post-Proposal Governance Gate — §44 Canonical Architecture
 *
 * Evaluated AFTER the Twin/agent generates a proposal.
 *
 * Dimensions:
 * - Risk: blast radius, reversibility, systemic impact
 * - Evidence: sufficient supporting evidence attached
 * - Confidence: proposal reliability
 * - Approval requirement: does policy require human authorization?
 *
 * Output:
 * - AUTO_APPROVE
 * - REQUIRE_HUMAN_APPROVAL
 * - DENY
 *
 * Invariant:
 * - Confidence never grants authority.
 * - High confidence does not bypass required human approval for consequential actions.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type PostProposalDecision = "AUTO_APPROVE" | "REQUIRE_HUMAN_APPROVAL" | "DENY";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface EvidenceRef {
  evidenceId: string;
  source: string;
  type: string;
  retrievedAt: string;
}

export interface Actor {
  actorId: string;
  actorType: "USER" | "TWIN" | "AGENT" | "SYSTEM";
  scopes: string[];
  permittedEntityTypes?: string[];
}

export interface Capability {
  id: string;
  requiredScopes: string[];
  requiresPreApproval?: boolean;
  riskLevel?: RiskLevel;
  promotionPolicy?: string;
  requiresHumanApproval?: boolean;
  requiresEvidence?: boolean;
}

export interface GovernanceContext {
  actor?: Actor;
  capability?: Capability;
  tenantPolicy?: {
    prohibitedCapabilities?: string[];
    approvalPolicies?: Record<string, string>;
  };
  entityRefs?: { entityId: string; entityType: string }[];
  confidence?: number;
  evidence?: EvidenceRef[];
  proposal?: {
    summary: string;
    affectedSystems: string[];
    executionMode?: string;
  };
}

export interface PostProposalEvaluation {
  decision: PostProposalDecision;
  reason: string;
  /** Risk classification of the proposal */
  riskLevel?: RiskLevel;
  /** Confidence score (informational only, does not override authority) */
  confidenceInterpretation?: string;
  /** Missing evidence if any */
  missingEvidence?: string[];
  /** Whether this decision is cached */
  cached?: boolean;
}

export interface PostProposalGateProps {
  context: GovernanceContext;
  onEvaluate: (context: GovernanceContext) => Promise<PostProposalEvaluation>;
  isLoading?: boolean;
  className?: string;
}

// ─── Risk Classification ─────────────────────────────────────────────────────

function classifyRisk(context: GovernanceContext): RiskLevel {
  const capabilityRisk = context.capability?.riskLevel ?? "LOW";
  const affectedSystems = context.proposal?.affectedSystems?.length ?? 0;
  const executionMode = context.proposal?.executionMode;

  // API_CONNECTOR mutation with multiple systems = higher risk
  if (capabilityRisk === "CRITICAL") return "CRITICAL";
  if (capabilityRisk === "HIGH") return "HIGH";
  if (affectedSystems > 3 && executionMode === "API_CONNECTOR") return "HIGH";
  if (affectedSystems > 1 && ["HIGH", "MEDIUM"].includes(capabilityRisk)) return "HIGH";
  if (affectedSystems > 0 && capabilityRisk === "MEDIUM") return "MEDIUM";
  if (executionMode === "API_WRAPPER" || executionMode === "MCP") return "MEDIUM";

  return capabilityRisk;
}

// ─── Default Evaluation ──────────────────────────────────────────────────────

export async function evaluatePostProposalGate(
  context: GovernanceContext
): Promise<PostProposalEvaluation> {
  const riskLevel = classifyRisk(context);
  const missingEvidence: string[] = [];
  const requiredEvidence = context.capability?.requiresEvidence ?? false;

  // 1. Evidence check
  if (requiredEvidence && (!context.evidence || context.evidence.length === 0)) {
    missingEvidence.push("No evidence attached");
  }

  // 2. Confidence interpretation
  const confidence = context.confidence ?? 0;
  let confidenceInterpretation = "No confidence estimate available";
  if (confidence >= 0.9) confidenceInterpretation = "High confidence proposal";
  else if (confidence >= 0.7) confidenceInterpretation = "Moderate confidence proposal";
  else if (confidence > 0) confidenceInterpretation = "Low confidence — requires scrutiny";

  // 3. Approval requirement check
  // Critical: confidence NEVER grants authority. Policy does.
  // Adaptive Workbench: Check schema governance defaults for approval requirements
  const schemaRequiresApproval = (context as any).schemaGovernanceDefaults?.requiresApproval ?? [];
  const capabilityInRequiredApprovals =
    (context.capability?.id && schemaRequiresApproval.includes(context.capability.id)) ?? false;
  
  const requiresHumanApproval =
    context.capability?.requiresHumanApproval ??
    capabilityInRequiredApprovals ??
    (riskLevel === "HIGH" || riskLevel === "CRITICAL");

  if (requiresHumanApproval) {
    return {
      decision: "REQUIRE_HUMAN_APPROVAL",
      reason: `Risk level ${riskLevel} requires human approval`,
      riskLevel,
      confidenceInterpretation,
      missingEvidence: missingEvidence.length > 0 ? missingEvidence : undefined,
    };
  }

  // 4. Evidence gate
  if (missingEvidence.length > 0) {
    return {
      decision: "REQUIRE_HUMAN_APPROVAL",
      reason: `Insufficient evidence: ${missingEvidence.join(", ")}`,
      riskLevel,
      confidenceInterpretation,
      missingEvidence,
    };
  }

  // 5. DENY cases
  if (!context.actor && !context.proposal) {
    return {
      decision: "DENY",
      reason: "Insufficient governance context for proposal evaluation",
      riskLevel,
      confidenceInterpretation,
    };
  }

  return {
    decision: "AUTO_APPROVE",
    reason: `Risk ${riskLevel}, evidence sufficient, no human approval required`,
    riskLevel,
    confidenceInterpretation,
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

export function PostProposalGate({
  context,
  onEvaluate,
  isLoading = false,
}: PostProposalGateProps) {
  return null;
}
