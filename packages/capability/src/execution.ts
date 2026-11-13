/**
 * Governed execution runtime.
 *
 * This is the body of Hermes: verify authority, dispatch through a provider
 * capability adapter, read provider reality back, reconcile against the plan's
 * expected effects, and emit a promotion envelope for the Pipeline.
 *
 * It performs no canonical Spine write of its own — Promotion Law.
 */

import type { AuthorizedExecutionCommand, VerifyAuthorityInput } from "./authorization";
import { AuthorityError, verifyAuthorizedCommand } from "./authorization";
import { executableSpineAnchor } from "./spine-execution-gate";
import type { ExecutionPlan } from "./execution-plan";
import { isDecisionExpired, type GovernanceDecision } from "./governance";
import type { ObservedEffect, ReconciliationResult } from "./reconciliation";
import { reconcile } from "./reconciliation";
import type { PromotionEnvelope } from "./promotion";
import { buildPromotionEnvelope } from "./promotion";
import type { StructuredError } from "./runtime-result";
import { structuredError } from "./runtime-result";

export interface ProviderDispatch {
  readonly plan: ExecutionPlan;
  readonly toolCapabilityId: string;
  readonly connectionId: string;
  readonly idempotencyKey: string;
  readonly normalizedInput: Readonly<Record<string, unknown>>;
}

export interface ProviderDispatchResult {
  readonly acknowledged: boolean;
  readonly providerReference?: string;
  readonly raw?: Readonly<Record<string, unknown>>;
  readonly error?: StructuredError;
}

/**
 * A provider adapter. `dispatch` performs the call; `observe` reads provider
 * reality back so an HTTP 2xx is never mistaken for a completed effect.
 */
export interface ProviderCapabilityAdapter {
  readonly toolCapabilityId: string;
  dispatch(request: ProviderDispatch): Promise<ProviderDispatchResult>;
  observe(
    request: ProviderDispatch,
    dispatchResult: ProviderDispatchResult
  ): Promise<readonly ObservedEffect[]>;
}

export class ProviderAdapterRegistry {
  readonly #adapters = new Map<string, ProviderCapabilityAdapter>();

  register(adapter: ProviderCapabilityAdapter): void {
    this.#adapters.set(adapter.toolCapabilityId, adapter);
  }

  get(toolCapabilityId: string): ProviderCapabilityAdapter | undefined {
    return this.#adapters.get(toolCapabilityId);
  }
}

export interface GovernedExecutionResult {
  readonly executionId: string;
  readonly plan: ExecutionPlan;
  readonly decision: GovernanceDecision;
  readonly dispatch: ProviderDispatchResult;
  readonly reconciliation: ReconciliationResult;
  readonly promotion: PromotionEnvelope;
  /**
   * True only when provider reality was reconciled. An execution is never
   * presented to a user as complete before this is true.
   */
  readonly complete: boolean;
}

export interface ExecuteGovernedInput extends Omit<VerifyAuthorityInput, "command"> {
  readonly command: AuthorizedExecutionCommand;
  readonly adapters: ProviderAdapterRegistry;
  /**
   * Fresh S5 authority proof injected by the trusted runtime.
   * The preflight must read current binding/delegation state from One Access.
   * Not a client-supplied flag and not an LLM decision.
   *
   * Hermes always supplies the service-bound fresh check. Package-level
   * isolated fixtures may omit it; omission never certifies live authority.
   */
  readonly s5Preflight?: (input: {
    readonly command: AuthorizedExecutionCommand;
    readonly plan: ExecutionPlan;
    readonly decision: GovernanceDecision;
    readonly approvedBy?: string;
  }) => Promise<void>;
}

/**
 * Execute an already-authorized command.
 *
 * Refusals throw {@link AuthorityError} before any provider is contacted.
 * Provider failure is reported as a failed reconciliation, never as success.
 */
export async function executeGoverned(
  input: ExecuteGovernedInput
): Promise<GovernedExecutionResult> {
  const verified = await verifyAuthorizedCommand({
    ...input,
    preDispatch: input.s5Preflight ? ({ plan, decision, approval }) =>
      input.s5Preflight!({ command: input.command, plan, decision, approvedBy: approval?.approvedBy }) : undefined,
  });
  const { plan, decision, approval, executionId } = verified;
  // Token consumption and the durable claim cross awaited owner boundaries.
  // Authority can change there; do not dispatch using only the earlier check.
  await input.s5Preflight?.({ command: input.command, plan, decision, approvedBy: approval?.approvedBy });
  const dispatchTime = (input.now ?? new Date()).getTime();
  if (isDecisionExpired(decision, new Date(dispatchTime)))
    throw new AuthorityError("decision_expired", "Governance decision expired before provider dispatch");
  if (approval && (!Number.isFinite(Date.parse(approval.expiresAt)) || Date.parse(approval.expiresAt) <= dispatchTime))
    throw new AuthorityError("approval_token_rejected", "Approval token expired before provider dispatch", { approvalFailure: "token_expired" });

  const spineAnchor = executableSpineAnchor({
    workId: plan.workId,
    entityId: plan.entityId,
    normalizedInput: plan.normalizedInput,
  });
  if (!spineAnchor.ok) {
    throw new AuthorityError(
      "spine_anchor_required",
      "Nothing executes without a Spine Fabric record."
    );
  }

  const adapter = input.adapters.get(plan.toolCapabilityId);
  if (!adapter) {
    throw new AuthorityError(
      "tool_capability_mismatch",
      `No registered provider adapter for tool capability ${plan.toolCapabilityId}`
    );
  }

  const request: ProviderDispatch = {
    plan,
    toolCapabilityId: plan.toolCapabilityId,
    connectionId: plan.connectionId,
    idempotencyKey: plan.idempotencyKey,
    normalizedInput: plan.normalizedInput,
  };

  let dispatchResult: ProviderDispatchResult;
  try {
    dispatchResult = await adapter.dispatch(request);
  } catch (error) {
    dispatchResult = {
      acknowledged: false,
      error: structuredError(
        "provider_dispatch_failed",
        error instanceof Error ? error.message : "Provider dispatch failed",
        { retryable: true }
      ),
    };
  }

  const observedEffects = dispatchResult.error
    ? []
    : await adapter.observe(request, dispatchResult).catch(() => []);

  const reconciliation = reconcile({
    executionId,
    plan,
    observedEffects,
    providerError: dispatchResult.error,
  });

  const promotion = buildPromotionEnvelope({
    plan,
    decision,
    reconciliation,
    executionId,
    approvedBy: approval?.approvedBy,
    workId: plan.workId,
    entityId: plan.entityId,
  });

  return {
    executionId,
    plan,
    decision,
    dispatch: dispatchResult,
    reconciliation,
    promotion,
    complete: reconciliation.state === "reconciled",
  };
}
