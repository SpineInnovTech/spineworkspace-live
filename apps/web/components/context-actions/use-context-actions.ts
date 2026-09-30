"use client";

/**
 * useContextActions — the single hook for surfacing OODA context actions.
 *
 * OODA is the behavioral grammar of every block (Observe = Store in Spine,
 * Orient = Ask your Twin, Decide = Assign your Twin, Act = Approve Twin's
 * Action) — never an explicit toolbar. This hook wraps the canonical
 * `decideContextActions` decision so any surface (domain view, workbench
 * shell, signal card, canvas) can surface ambient, governed actions without
 * hand-assembling the decision input.
 *
 * Shell buttons that bypass this primitive (static four-button rows, dead
 * OODA bars) are canon drift and are being retired — see
 * ARCHITECTURE_LOCK_v2.md, OODA Grammar.
 */

import { useEffect, useMemo, useState } from "react";

import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";
import type {
  AuthorizedAction,
  AuthorizedProposal,
  AuthorizedProjectionPayload,
  AuthorizedSpineEntity,
} from "@/components/projections/domain-view-shell";
import type {
  ContextActionDecisionInput,
  ContextActionOwner,
} from "@/components/context-actions/context-action-slot";
import { decideContextActions } from "@/components/context-actions/context-action-slot";

export interface ContextActionInteractions {
  /**
   * Presence gates the affordance; the invocation itself flows through the
   * owning shell, so handlers may take richer arguments.
   */
  onAssignTwin?: (...args: never[]) => unknown;
  onStoreInSpine?: (...args: never[]) => unknown;
  onApproveProposal?: (proposalId: string, ...args: never[]) => unknown;
}

export interface AssembleContextActionDecisionInput {
  profile: ResolvedProjectionProfile;
  payload: AuthorizedProjectionPayload;
  activeContext: ActiveContextBundle | null;
  owner: ContextActionOwner;
  interactions?: ContextActionInteractions;
  entity?: AuthorizedSpineEntity;
  action?: AuthorizedAction;
  proposal?: AuthorizedProposal;
  candidate?: ContextActionDecisionInput["candidate"];
  now: Date;
}

/**
 * Pure assembly of the canonical OODA context-action decision for an owner.
 * Used directly by shells that render per-owner slots synchronously, and by
 * `useContextActions` for hook-based consumers.
 */
export function assembleContextActionDecision({
  profile,
  payload,
  activeContext,
  owner,
  interactions,
  entity,
  action,
  proposal,
  candidate,
  now,
}: AssembleContextActionDecisionInput) {
  return decideContextActions({
    controls: profile.interactionPolicy.controls,
    contextBundle: activeContext,
    expected: {
      tenantId: payload.workbench.tenant_id,
      principalId: profile.dimensions.principalId,
      projectionId: profile.projectionId ?? "",
      viewId: profile.selectedView?.id ?? "",
      selectionId: owner.kind === "record" ? owner.id : activeContext?.selection.entityId,
      selectionType:
        owner.kind === "record" ? entity?.entity_type : activeContext?.selection.entityType,
      returnRoute: `/${profile.selectedView?.path ?? ""}`,
      owner,
    },
    objective:
      action?.objective ??
      (typeof action?.metadata?.objective === "string" ? action.metadata.objective : undefined),
    capabilityIds: action ? [action.capability_id] : [],
    actionId: action?.id,
    candidate,
    proposal: proposal
      ? {
          proposalId: proposal.id,
          status: proposal.status,
          expiresAt: proposal.expires_at,
          owner: proposal.owner,
          entityId: proposal.entity_id,
          entityType: proposal.entity_type,
          capabilityId: proposal.capability_id,
          actionId: proposal.action_id,
          governanceDecision:
            payload.workbench.governance.find(
              (decision) => decision.capability_id === proposal.capability_id
            )?.decision ?? "blocked",
        }
      : undefined,
    bindings: {
      askTwin: true,
      assignTwin: Boolean(interactions?.onAssignTwin),
      storeInSpine: Boolean(interactions?.onStoreInSpine),
      approve: Boolean(interactions?.onApproveProposal),
    },
    now: now.toISOString(),
  });
}

export interface UseContextActionsInput extends Omit<AssembleContextActionDecisionInput, "now"> {
  /**
   * Clock override for tests. Defaults to a shared 30-second tick so
   * proposal-expiry gating reacts without consumer re-renders.
   */
  now?: Date;
}

/**
 * Decide which OODA context actions are available for an owner, using the
 * projection profile's interaction policy, the authorized payload, and the
 * active context bundle. Returns the canonical decision for
 * `<ContextActionSlot>`.
 */
export function useContextActions({
  profile,
  payload,
  activeContext,
  owner,
  interactions,
  entity,
  action,
  proposal,
  candidate,
  now,
}: UseContextActionsInput) {
  // A shared low-frequency tick keeps expiry-gated decisions honest without
  // requiring consumers to re-render on their own clock.
  const [tickNow, setTickNow] = useState(() => new Date());
  useEffect(() => {
    if (now) return;
    const timer = window.setInterval(() => setTickNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, [now]);

  const clock = now ?? tickNow;

  return useMemo(
    () =>
      assembleContextActionDecision({
        profile,
        payload,
        activeContext,
        owner,
        interactions,
        entity,
        action,
        proposal,
        candidate,
        now: clock,
      }),
    [
      profile,
      payload,
      activeContext,
      owner,
      interactions?.onAssignTwin,
      interactions?.onStoreInSpine,
      interactions?.onApproveProposal,
      entity,
      action,
      proposal,
      candidate,
      clock,
    ]
  );
}
