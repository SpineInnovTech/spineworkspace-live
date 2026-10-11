/**
 * Pre-Proposal Governance Gate — §44 Canonical Architecture
 *
 * Cheap, fast gate evaluated BEFORE the Twin/agent generates a proposal.
 *
 * Dimensions:
 * - Authority: Can this actor request this capability?
 * - Scope: Can this data/entity/system be affected?
 * - Policy: Is this action permitted by tenant policy?
 *
 * Output:
 * - ALLOW_PROCEED
 * - DENY
 * - REQUIRE_PRE_APPROVAL
 *
 * Governing invariant:
 * - Confidence never grants authority.
 */

import type { GovernanceContext } from "./post-proposal-gate";

// ─── Types ───────────────────────────────────────────────────────────────────

export type PreProposalDecision = "ALLOW_PROCEED" | "DENY" | "REQUIRE_PRE_APPROVAL";

export interface PreProposalEvaluation {
  decision: PreProposalDecision;
  reason: string;
  blockingDimension?: "AUTHORITY" | "SCOPE" | "POLICY";
  missingScopes?: string[];
  blockedPolicy?: string;
  cached?: boolean;
}

export interface PreProposalGateProps {
  context: GovernanceContext;
  onEvaluate: (context: GovernanceContext) => Promise<PreProposalEvaluation>;
  isLoading?: boolean;
  className?: string;
}

// ─── Evaluation ──────────────────────────────────────────────────────────────

export async function evaluatePreProposalGate(
  context: GovernanceContext
): Promise<PreProposalEvaluation> {
  const actor = context.actor;
  const capability = context.capability;
  const actorScopes = actor?.scopes ?? [];
  const requiredScopes = capability?.requiredScopes ?? [];
  const entityRefs = context.entityRefs ?? [];

  const missingScopes: string[] = [];

  // 1. Authority: actor must have all required scopes
  for (const scope of requiredScopes) {
    if (!actorScopes.includes(scope) && !actorScopes.includes("*")) {
      missingScopes.push(scope);
    }
  }

  if (missingScopes.length > 0) {
    return {
      decision: "DENY",
      reason: `Actor lacks required scopes: ${missingScopes.join(", ")}`,
      blockingDimension: "AUTHORITY",
      missingScopes,
    };
  }

  // 2. Scope: actor must be permitted to access referenced entity types
  if (entityRefs.length > 0 && actor?.permittedEntityTypes) {
    const unauthorized = entityRefs
      .map((ref) => ref.entityType)
      .filter(
        (type, idx, arr) => arr.indexOf(type) === idx && !actor.permittedEntityTypes!.includes(type)
      );

    if (unauthorized.length > 0) {
      return {
        decision: "DENY",
        reason: `Actor cannot access entity types: ${unauthorized.join(", ")}`,
        blockingDimension: "SCOPE",
      };
    }
  }

  // 3. Policy: tenant may explicitly prohibit a capability
  if (capability?.id && context.tenantPolicy?.prohibitedCapabilities?.includes(capability.id)) {
    return {
      decision: "DENY",
      reason: `Capability ${capability.id} is prohibited by tenant policy`,
      blockingDimension: "POLICY",
      blockedPolicy: "prohibited_capabilities",
    };
  }

  // 4. Pre-approval: some capabilities require authorization before Twin reasoning
  if (capability?.requiresPreApproval) {
    return {
      decision: "REQUIRE_PRE_APPROVAL",
      reason: "Capability requires pre-approval before Twin reasoning",
      blockingDimension: "POLICY",
    };
  }

  return {
    decision: "ALLOW_PROCEED",
    reason: "Authority, scope, and policy checks passed",
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

export function PreProposalGate({ context: _context, onEvaluate: _onEvaluate, _isLoading = false }: PreProposalGateProps) {
  return null;
}
