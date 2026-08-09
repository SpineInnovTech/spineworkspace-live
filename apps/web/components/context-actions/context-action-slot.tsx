"use client";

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
}

export interface ContextActionDecisionInput {
  controls: readonly InteractionControl[];
  contextBundle: ActiveContextBundle | null;
  expected: {
    tenantId: string;
    projectionId: string;
    viewId: string;
    selectionId?: string;
  };
  objective?: string;
  capabilityIds: string[];
  candidate?: ContextActionCandidate;
  proposal?: ContextActionProposal;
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
    context.projection.projectionId !== input.expected.projectionId ||
    context.projection.viewId !== input.expected.viewId
  ) {
    return false;
  }
  if (input.expected.selectionId && context.selection.entityId !== input.expected.selectionId) {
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

  let askTwin: ContextActionDecision["askTwin"];
  if (!hasControl(input.controls, "ask-twin")) {
    askTwin = "hidden";
    reasons.push("Ask Twin hidden: the server profile did not permit it.");
  } else if (!permittedContext) {
    askTwin = "disabled";
    reasons.push(
      input.contextBundle
        ? "Ask Twin disabled: the context bundle does not match the current tenant, view, or selection."
        : "Ask Twin disabled: a permitted context bundle is required."
    );
  } else {
    askTwin = "available";
  }

  let assignTwin: ContextActionDecision["assignTwin"];
  if (!hasControl(input.controls, "assign-twin")) {
    assignTwin = "hidden";
    reasons.push("Assign Twin hidden: the server profile did not permit it.");
  } else {
    const hasObjective = Boolean(input.objective?.trim());
    const hasCapability = hasAllowedCapabilities(input);
    assignTwin = hasObjective && hasCapability ? "available" : "disabled";
    if (!hasObjective) reasons.push("Assign Twin disabled: a concrete objective is required.");
    if (!hasCapability)
      reasons.push("Assign Twin disabled: an allowed contextual capability is required.");
  }

  let storeInSpine: ContextActionDecision["storeInSpine"];
  if (!hasControl(input.controls, "store-in-spine")) {
    storeInSpine = "hidden";
    reasons.push("Store in Spine hidden: the server profile did not permit it.");
  } else if (input.candidate?.canonical || input.candidate?.origin === "canonical") {
    storeInSpine = "already_canonical";
    reasons.push("Store in Spine unavailable: this record is already canonical.");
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
  } else if (
    !approveControl.proposalId ||
    input.proposal?.proposalId !== approveControl.proposalId ||
    input.proposal.status !== "pending"
  ) {
    approve = "disabled";
    reasons.push(
      "Approve Twin's Action disabled: the pending proposal does not match this authority."
    );
  } else {
    approve = "available";
    proposalId = approveControl.proposalId;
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
  const reasonId = `context-action-reasons-${owner.kind}-${owner.id}`;
  const hasVisibleAction =
    decision.askTwin !== "hidden" ||
    decision.assignTwin !== "hidden" ||
    decision.storeInSpine !== "hidden" ||
    decision.approve !== "hidden";

  if (!hasVisibleAction) return null;

  return (
    <div className="space-y-2" role="group" aria-label={`${owner.label} actions`}>
      <div className="flex flex-wrap gap-2">
        {decision.askTwin !== "hidden" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`Ask your Twin about ${owner.label}`}
            aria-describedby={decision.askTwin === "disabled" ? reasonId : undefined}
            disabled={decision.askTwin === "disabled"}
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
            aria-describedby={decision.assignTwin === "disabled" ? reasonId : undefined}
            disabled={decision.assignTwin === "disabled"}
            onClick={(event) => onInvokeTwin?.("assign", invocation, event.currentTarget)}
          >
            Assign your Twin
          </Button>
        )}
        {decision.storeInSpine === "available" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`Store ${owner.label} in Spine`}
            onClick={() => onStoreInSpine?.(owner)}
          >
            Store in Spine
          </Button>
        )}
        {decision.storeInSpine === "disabled" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={`Store ${owner.label} in Spine`}
            aria-describedby={reasonId}
            disabled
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
            aria-describedby={decision.approve === "disabled" ? reasonId : undefined}
            disabled={decision.approve === "disabled"}
            onClick={() => {
              if (decision.proposalId) onApprove?.(decision.proposalId, owner);
            }}
          >
            Approve Twin&apos;s Action
          </Button>
        )}
      </div>
      {decision.reasons.length > 0 && (
        <ul id={reasonId} className="space-y-1 text-xs text-muted-foreground">
          {decision.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
