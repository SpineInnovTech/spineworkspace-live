"use client";

// Context Action Slot — governs what actions are available on a work item.
// Receives ActiveContextBundle + InteractionControl → decides: Ask your Twin / Assign your Twin / Store in Spine / Approve Twin's Action.
// This is the governed capability surface — user never writes directly to source tools.
// All mutations follow: Intent → Twin Proposal → Capability Resolution → Policy Check →
// Approval (if required) → Execution → Provider Acceptance → Reconciliation → Spine Update.

import type { GovernanceDecisionOutcome } from "@integratewise/capability";
import type { ActiveContextBundle } from "@integratewise/context-contracts";
import type { InteractionControl } from "@integratewise/workbench-config";

import { Button } from "@/components/ui/button";

export interface FocusableActionInvoker {
  focus(): void;
}

export interface ContextActionDecision {
  askTwin: "available" | "hidden" | "disabled";
  assignTwin: "available" | "hidden" | "disabled";
  storeInSpine: "available" | "hidden" | "already_canonical" | "disabled";
  approve: "available" | "hidden" | "disabled";
  proposalId?: string;
  reasons: string[];
}

export type ContextActionOwnerKind = "section" | "record" | "selection" | "signal" | "canvas";

export interface ContextActionOwner {
  kind: ContextActionOwnerKind;
  id: string;
  label: string;
}

export interface ContextActionCandidate {
  origin: "canonical" | "external" | "manual" | "ai";
  evidenceIds: string[];
  canonical: boolean;
}

export interface ContextActionProposal {
  proposalId: string;
  status: "pending" | "approved" | "rejected" | "expired";
  expiresAt?: string;
  owner: Pick<ContextActionOwner, "kind" | "id">;
  entityId?: string;
  entityType?: string;
  capabilityId: string;
  actionId: string;
  /** Canonical Governance vocabulary. A projection, not an authorization. */
  governanceDecision: GovernanceDecisionOutcome;
}

export interface ContextActionBindings {
  askTwin: boolean;
  assignTwin: boolean;
  storeInSpine: boolean;
  approve: boolean;
}

export interface ContextActionDecisionInput {
  controls: readonly InteractionControl[];
  contextBundle: ActiveContextBundle | null;
  expected: {
    tenantId: string;
    principalId?: string;
    projectionId: string;
    viewId: string;
    selectionId?: string;
    selectionType?: string;
    returnRoute?: string;
    owner?: Pick<ContextActionOwner, "kind" | "id">;
  };
  objective?: string;
  capabilityIds: string[];
  actionId?: string;
  candidate?: ContextActionCandidate;
  proposal?: ContextActionProposal;
  bindings?: Partial<ContextActionBindings>;
  now?: string;
}

export interface ContextualTwinInvocation {
  owner: ContextActionOwner;
  contextBundle: ActiveContextBundle | null;
  provenance?: Array<{
    sourceRef: string;
    observedAt?: string;
    confidence?: number;
  }>;
  capabilityRoute?: string;
  risk?: string;
  approvalState?: string;
  /** Business-context alignment (canon §1A): the objective/goal chain and KPIs
   *  this work serves, plus its business-priority rank. */
  businessAlignment?: {
    objectiveLabel?: string;
    goalLabel?: string;
    /** 1 = highest business priority; set only when priority inputs exist. */
    priorityRank?: number;
    kpis: Array<{ label: string; currentValue: number; unit?: string }>;
    chainComplete: boolean;
  };
}

/**
 * Order context-action-bearing work items by business priority (canon §1A):
 * lower `priorityRank` (1 = highest) ranks first, items without a resolved rank
 * fall to the end, and ties preserve the caller's stable order. Never fabricates
 * a rank — items lacking one are simply not promoted.
 */
export function orderByBusinessPriority<T>(
  items: readonly T[],
  rankOf: (item: T) => number | undefined
): T[] {
  return items
    .map((item, index) => ({ item, index, rank: rankOf(item) }))
    .sort((a, b) => {
      const ra = a.rank ?? Number.POSITIVE_INFINITY;
      const rb = b.rank ?? Number.POSITIVE_INFINITY;
      if (ra !== rb) return ra - rb;
      return a.index - b.index;
    })
    .map((entry) => entry.item);
}

function hasControl(
  controls: readonly InteractionControl[],
  id: InteractionControl["id"]
): boolean {
  return controls.some((control) => control.id === id);
}

function approvalControl(controls: readonly InteractionControl[]): InteractionControl | undefined {
  return controls.find((control) => control.id === "approve-twin-action");
}

function contextMatches(input: ContextActionDecisionInput): boolean {
  const context = input.contextBundle;
  if (!context) return false;
  if (
    context.tenantId !== input.expected.tenantId ||
    (input.expected.principalId && context.principal.principalId !== input.expected.principalId) ||
    context.projection.projectionId !== input.expected.projectionId ||
    context.projection.viewId !== input.expected.viewId ||
    (input.expected.returnRoute && context.returnState.route !== input.expected.returnRoute)
  ) {
    return false;
  }
  if (input.expected.owner?.id) {
    const returnOwnerId = context.returnState.owner?.id ?? (context.returnState as any).ownerId;
    if (returnOwnerId !== input.expected.owner.id) {
      return false;
    }
  }
  if (input.expected.selectionId) {
    if (context.selection.entityId !== input.expected.selectionId) {
      return false;
    }
    if (context.returnState.selectionId !== input.expected.selectionId) {
      return false;
    }
  }
  if (
    input.expected.selectionType &&
    context.selection.entityType !== input.expected.selectionType
  ) {
    return false;
  }
  const expiresAt = Date.parse(context.expiresAt);
  const evaluatedAt = Date.parse(input.now ?? new Date().toISOString());
  return Number.isFinite(expiresAt) && Number.isFinite(evaluatedAt) && expiresAt > evaluatedAt;
}

function hasAllowedCapabilities(input: ContextActionDecisionInput): boolean {
  if (!contextMatches(input) || input.capabilityIds.length === 0 || !input.contextBundle) {
    return false;
  }
  const allowed = new Set(
    input.contextBundle.capabilities
      .filter((capability) => capability.allowed)
      .map((capability) => capability.capabilityId)
  );
  return input.capabilityIds.every((capabilityId) => allowed.has(capabilityId));
}

function hasAuthorizedCandidateEvidence(input: ContextActionDecisionInput): boolean {
  const candidate = input.candidate;
  if (!candidate || candidate.evidenceIds.length === 0 || !input.contextBundle) return false;
  const evidence = new Set(input.contextBundle.evidence.items.map((item) => item.evidenceId));
  return candidate.evidenceIds.every((evidenceId) => evidence.has(evidenceId));
}

export function decideContextActions(input: ContextActionDecisionInput): ContextActionDecision {
  const reasons: string[] = [];
  const permittedContext = contextMatches(input);
  const bindings: ContextActionBindings = {
    askTwin: input.bindings?.askTwin ?? true,
    assignTwin: input.bindings?.assignTwin ?? true,
    storeInSpine: input.bindings?.storeInSpine ?? true,
    approve: input.bindings?.approve ?? true,
  };

  let askTwin: ContextActionDecision["askTwin"];
  if (!hasControl(input.controls, "ask-twin")) {
    askTwin = "hidden";
    reasons.push("Ask your Twin hidden: the server profile did not permit it.");
  } else if (!permittedContext) {
    askTwin = "disabled";
    reasons.push(
      input.contextBundle
        ? "Ask your Twin disabled: the context bundle does not match the current tenant, view, or selection."
        : "Ask your Twin disabled: a permitted context bundle is required."
    );
  } else if (!bindings.askTwin) {
    askTwin = "disabled";
    reasons.push("Ask your Twin disabled: no executable contextual binding is available.");
  } else {
    askTwin = "available";
  }

  let assignTwin: ContextActionDecision["assignTwin"];
  if (!hasControl(input.controls, "assign-twin")) {
    assignTwin = "hidden";
    reasons.push("Assign your Twin hidden: the server profile did not permit it.");
  } else {
    const hasObjective = Boolean(input.objective?.trim());
    const hasCapability = hasAllowedCapabilities(input);
    assignTwin = bindings.assignTwin && hasObjective && hasCapability ? "available" : "disabled";
    if (!bindings.assignTwin)
      reasons.push("Assign your Twin disabled: no executable contextual binding is available.");
    if (!hasObjective) reasons.push("Assign your Twin disabled: a concrete objective is required.");
    if (!hasCapability)
      reasons.push("Assign your Twin disabled: an allowed contextual capability is required.");
  }

  let storeInSpine: ContextActionDecision["storeInSpine"];
  if (!hasControl(input.controls, "store-in-spine")) {
    storeInSpine = "hidden";
    reasons.push("Store in Spine hidden: the server profile did not permit it.");
  } else if (input.candidate?.canonical || input.candidate?.origin === "canonical") {
    storeInSpine = "already_canonical";
    reasons.push("Store in Spine unavailable: this record is already canonical.");
  } else if (!bindings.storeInSpine) {
    storeInSpine = "disabled";
    reasons.push("Store in Spine disabled: no governed store binding is available.");
  } else if (!input.candidate || input.candidate.evidenceIds.length === 0) {
    storeInSpine = "disabled";
    reasons.push("Store in Spine disabled: candidate evidence is required.");
  } else if (!permittedContext) {
    storeInSpine = "disabled";
    reasons.push("Store in Spine disabled: candidate evidence does not match this owner.");
  } else if (
    input.candidate &&
    ["external", "manual", "ai"].includes(input.candidate.origin) &&
    hasAuthorizedCandidateEvidence(input)
  ) {
    storeInSpine = "available";
  } else {
    storeInSpine = "disabled";
    reasons.push("Store in Spine disabled: candidate evidence is required.");
  }

  const approveControl = approvalControl(input.controls);
  let approve: ContextActionDecision["approve"];
  let proposalId: string | undefined;
  if (!approveControl) {
    approve = "hidden";
    reasons.push("Approve Twin's Action hidden: the server profile did not permit it.");
  } else if (!bindings.approve) {
    approve = "disabled";
    reasons.push("Approve Twin's Action disabled: no governed approval binding is available.");
  } else {
    const proposal = input.proposal;
    const evaluatedAt = Date.parse(input.now ?? new Date().toISOString());
    const proposalExpiry = proposal?.expiresAt ? Date.parse(proposal.expiresAt) : Number.NaN;
    const proposalMatches = Boolean(
      permittedContext &&
      approveControl.proposalId &&
      proposal?.proposalId === approveControl.proposalId &&
      proposal.status === "pending" &&
      Number.isFinite(proposalExpiry) &&
      Number.isFinite(evaluatedAt) &&
      proposalExpiry > evaluatedAt &&
      (!input.expected.owner || proposal.owner.kind === input.expected.owner.kind) &&
      (!input.expected.owner || proposal.owner.id === input.expected.owner.id) &&
      (!input.expected.selectionId || proposal.entityId === input.expected.selectionId) &&
      (!input.expected.selectionType || proposal.entityType === input.expected.selectionType) &&
      proposal.capabilityId.length > 0 &&
      input.capabilityIds.includes(proposal.capabilityId) &&
      (!input.actionId || proposal.actionId === input.actionId) &&
      proposal.governanceDecision === "approval_required" &&
      hasAllowedCapabilities({ ...input, capabilityIds: [proposal.capabilityId] })
    );
    if (!proposalMatches) {
      approve = "disabled";
      reasons.push(
        "Approve Twin's Action disabled: the pending proposal does not match this authority."
      );
    } else {
      approve = "available";
      proposalId = approveControl.proposalId;
    }
  }

  return {
    askTwin,
    assignTwin,
    storeInSpine,
    approve,
    ...(proposalId ? { proposalId } : {}),
    reasons,
  };
}

interface ContextActionSlotProps {
  owner: ContextActionOwner;
  decision: ContextActionDecision;
  invocation: ContextualTwinInvocation;
  onInvokeTwin?: (
    action: "ask" | "assign",
    invocation: ContextualTwinInvocation,
    invoker: FocusableActionInvoker
  ) => void;
  onStoreInSpine?: (owner: ContextActionOwner) => void;
  onApprove?: (proposalId: string, owner: ContextActionOwner) => void;
}

export function ContextActionSlot({
  owner,
  decision,
  invocation,
  onInvokeTwin,
  onStoreInSpine,
  onApprove,
}: ContextActionSlotProps) {
  const reasonBaseId = `context-action-reasons-${owner.kind}-${owner.id}`;
  const reasons = {
    ask: decision.reasons.filter((reason) => reason.startsWith("Ask your Twin")),
    assign: decision.reasons.filter((reason) => reason.startsWith("Assign your Twin")),
    store: decision.reasons.filter((reason) => reason.startsWith("Store in Spine")),
    approve: decision.reasons.filter((reason) => reason.startsWith("Approve Twin's Action")),
  };
  const askEnabled = decision.askTwin === "available" && Boolean(onInvokeTwin);
  const assignEnabled = decision.assignTwin === "available" && Boolean(onInvokeTwin);
  const storeEnabled = decision.storeInSpine === "available" && Boolean(onStoreInSpine);
  const approveEnabled = decision.approve === "available" && Boolean(onApprove);
  if (decision.askTwin === "available" && !onInvokeTwin)
    reasons.ask.push("Ask your Twin disabled: no executable contextual handler is attached.");
  if (decision.assignTwin === "available" && !onInvokeTwin)
    reasons.assign.push("Assign your Twin disabled: no executable contextual handler is attached.");
  if (decision.storeInSpine === "available" && !onStoreInSpine)
    reasons.store.push("Store in Spine disabled: no governed store handler is attached.");
  if (decision.approve === "available" && !onApprove)
    reasons.approve.push(
      "Approve Twin's Action disabled: no governed approval handler is attached."
    );
  const hasVisibleAction =
    decision.askTwin !== "hidden" ||
    decision.assignTwin !== "hidden" ||
    decision.storeInSpine !== "hidden" ||
    decision.approve !== "hidden";

  if (!hasVisibleAction) return null;

  const alignment = invocation.businessAlignment;
  // Objective → Goal chain segment (canon §13): shown when either resolves.
  const objectiveGoal = alignment
    ? [alignment.objectiveLabel, alignment.goalLabel].filter(Boolean).join(" → ")
    : "";
  const businessLine =
    alignment && alignment.kpis.length > 0
      ? [
          objectiveGoal || undefined,
          alignment.kpis
            .map((k) => `${k.label}: ${k.currentValue}${k.unit ?? ""}`)
            .join(" · "),
        ]
          .filter(Boolean)
          .join(" — ")
      : null;
  const priorityRank = alignment?.priorityRank;

  return (
    <div className="space-y-2" role="group" aria-label={`${owner.label} actions`}>
      {businessLine && (
        <p className="text-xs text-muted-foreground" title="Business context (canon §1A)">
          {typeof priorityRank === "number" && (
            <span
              className="mr-1 rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary"
              title="Business priority rank (1 = highest)"
            >
              P{priorityRank}
            </span>
          )}
          {businessLine}
          {!alignment?.chainComplete && " (partial chain)"}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {decision.askTwin !== "hidden" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`Ask your Twin about ${owner.label}`}
            aria-describedby={!askEnabled ? `${reasonBaseId}-ask` : undefined}
            disabled={!askEnabled}
            onClick={(event) => onInvokeTwin?.("ask", invocation, event.currentTarget)}
          >
            Ask your Twin
          </Button>
        )}
        {decision.assignTwin !== "hidden" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`Assign your Twin for ${owner.label}`}
            aria-describedby={!assignEnabled ? `${reasonBaseId}-assign` : undefined}
            disabled={!assignEnabled}
            onClick={(event) => onInvokeTwin?.("assign", invocation, event.currentTarget)}
          >
            Assign your Twin
          </Button>
        )}
        {(decision.storeInSpine === "available" || decision.storeInSpine === "disabled") && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`Store ${owner.label} in Spine`}
            aria-describedby={!storeEnabled ? `${reasonBaseId}-store` : undefined}
            disabled={!storeEnabled}
            onClick={() => onStoreInSpine?.(owner)}
          >
            Store in Spine
          </Button>
        )}
        {decision.storeInSpine === "already_canonical" && (
          <span className="rounded-md border px-2 py-1 text-xs text-muted-foreground">
            Already canonical
          </span>
        )}
        {decision.approve !== "hidden" && (
          <Button
            type="button"
            size="sm"
            aria-label={`Approve Twin's Action for ${owner.label}`}
            aria-describedby={!approveEnabled ? `${reasonBaseId}-approve` : undefined}
            disabled={!approveEnabled}
            onClick={() => {
              if (decision.proposalId) onApprove?.(decision.proposalId, owner);
            }}
          >
            Approve Twin&apos;s Action
          </Button>
        )}
      </div>
      {Object.entries(reasons).map(([action, actionReasons]) =>
        actionReasons.length ? (
          <ul
            key={action}
            id={`${reasonBaseId}-${action}`}
            className="space-y-1 text-xs text-muted-foreground"
          >
            {actionReasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        ) : null
      )}
    </div>
  );
}
