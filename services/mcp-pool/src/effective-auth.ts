/**
 * Contract-level effective MCP tool authorization inside MCP Registry / Pool.
 *
 * Consumes `@spineworkspace/contracts` (`effectiveMcpTools` and `decideMcpToolCall`)
 * directly so runtime invocation and discovery enforce the canonical intersection:
 *
 *   Tenant Pool ∩ Workspace Scope ∩ User Role ∩ Granted Permissions ∩ Host Authorization ∩ Policy
 */

import {
  decideMcpToolCall,
  effectiveMcpTools,
  type EffectiveMcpTool,
  type EffectiveMcpToolInputs,
  type EffectiveMcpToolSet,
  type McpToolCallDecision,
  type VerifiedMcpCaller,
} from "@spineworkspace/contracts";
import type { InvocationContext } from "./types";

export interface EffectiveAuthorizationEnvelope extends EffectiveMcpToolInputs {
  caller: VerifiedMcpCaller;
  instanceId: string;
  tool: string;
  approvalReference?: string | null;
  verifiedApproval?: boolean;
}

export type EffectiveInvocationDecision =
  | { allowed: true; effective: EffectiveMcpToolSet; tool?: EffectiveMcpTool }
  | { allowed: false; code: "governance_denied"; error: string; effective?: EffectiveMcpToolSet };

const READ_CAPABILITY_SUFFIX = /\.(list|get|search|status|health|discover|read|inspect)$/i;

export function isConsequentialCapability(capability: string): boolean {
  return !READ_CAPABILITY_SUFFIX.test(capability.trim());
}

export function evaluateEffectiveSet(
  inputs: EffectiveMcpToolInputs,
  caller: VerifiedMcpCaller
): EffectiveMcpToolSet {
  return effectiveMcpTools(inputs, caller);
}

export function evaluateEffectiveDecision(
  effective: EffectiveMcpToolSet,
  call: { instanceId: string; tool: string; approvalReference?: string | null }
): McpToolCallDecision {
  return decideMcpToolCall(effective, call);
}

export function verifyEffectiveInvocation(
  envelope: EffectiveAuthorizationEnvelope,
  context: InvocationContext
): EffectiveInvocationDecision {
  const caller = envelope.caller;
  if (!caller?.tenantId?.trim() || !caller.workspaceId?.trim() || !caller.principalId?.trim()) {
    return {
      allowed: false,
      code: "governance_denied",
      error: "effective_caller_incomplete",
    };
  }
  if (caller.tenantId !== context.tenantId.trim()) {
    return {
      allowed: false,
      code: "governance_denied",
      error: "effective_caller_tenant_mismatch",
    };
  }
  if (caller.principalId !== context.userId.trim()) {
    return {
      allowed: false,
      code: "governance_denied",
      error: "effective_caller_principal_mismatch",
    };
  }
  if (context.workspaceId?.trim() && caller.workspaceId !== context.workspaceId.trim()) {
    return {
      allowed: false,
      code: "governance_denied",
      error: "effective_caller_workspace_mismatch",
    };
  }

  const effective = effectiveMcpTools(
    {
      pool: envelope.pool,
      projection: envelope.projection,
      host: envelope.host,
      policies: envelope.policies,
    },
    caller
  );

  const decision = decideMcpToolCall(effective, {
    instanceId: envelope.instanceId,
    tool: envelope.tool,
    approvalReference: envelope.approvalReference ?? null,
  });

  if (decision.decision === "deny") {
    const specificReason =
      effective.denied.find(
        (d) =>
          (d.instanceId === null || d.instanceId === envelope.instanceId) &&
          (d.tool === null || d.tool === envelope.tool)
      )?.reason ?? decision.reason;
    return {
      allowed: false,
      code: "governance_denied",
      error: specificReason,
      effective,
    };
  }

  if (decision.decision === "approval_required") {
    return {
      allowed: false,
      code: "governance_denied",
      error: "approval_required",
      effective,
    };
  }

  if (decision.decision === "verify_approval") {
    const hasVerifiedExecution =
      envelope.verifiedApproval === true &&
      typeof context.executionPlanId === "string" &&
      context.executionPlanId.trim().length > 0;
    if (!hasVerifiedExecution) {
      return {
        allowed: false,
        code: "governance_denied",
        error: "approval_verification_required",
        effective,
      };
    }
  }

  return {
    allowed: true,
    effective,
    tool: decision.tool,
  };
}
