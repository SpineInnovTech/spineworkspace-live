"use client";

/**
 * Work OODA Controller — connects OODA buttons to canonical Work.
 *
 * OODA operates on an identified Work object, not as generic action buttons.
 *
 * Work W → Observe → Orient → Decide/Propose → CapabilityIntent
 *
 * The controller provides:
 *   - work_id, projection_id
 *   - business context refs
 *   - current state
 *   - signals
 *   - evidence
 *   - available capabilities
 *   - policy/governance state
 *
 * This connects the UI directly to the connected-agent runtime.
 */

import { useMemo, type ReactNode } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { useProjectionStatus } from "@/lib/hooks/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import type {
  AuthorizedSpineEntity,
  AuthorizedSignal,
  AuthorizedCapability,
  AuthorizedAction,
} from "@/components/projections/domain-view-shell";

// ─── Work Context for OODA ──────────────────────────────────────────────────

export interface WorkOODAContext {
  /** The Work entity being operated on */
  workId: string;
  /** Current projection ID */
  projectionId: string;
  /** Business context: goals, KPIs, signals affecting this Work */
  businessContext: {
    goals: string[];
    kpis: string[];
    signals: AuthorizedSignal[];
    priorities: string[];
  };
  /** Current state of the Work entity */
  currentState: {
    status?: string;
    stage?: string;
    assignee?: string;
    priority?: string;
    dueDate?: string;
    metadata: Record<string, unknown>;
  };
  /** Evidence and source refs */
  evidence: Array<{
    id: string;
    type: string;
    source: string;
    timestamp: string;
  }>;
  /** Available capabilities for this Work */
  capabilities: AuthorizedCapability[];
  /** Available actions (governed) */
  actions: AuthorizedAction[];
  /** Governance state */
  governance: Array<{
    actionId: string;
    state: string;
    requiresApproval: boolean;
  }>;
}

interface WorkOODAControllerProps {
  /** Work entity ID to operate on */
  workId: string;
  /** Entity type (e.g., "opportunity", "deal", "ticket") */
  entityType?: string;
  /** Children receive the OODA context */
  children: (context: WorkOODAContext | null, isLive: boolean) => ReactNode;
}

export function WorkOODAController({
  workId,
  entityType: _entityType = "work_item",
  children,
}: WorkOODAControllerProps) {
  const { data } = useHydrateProjection<{
    signals?: AuthorizedSignal[];
    capabilities?: AuthorizedCapability[];
    actions?: AuthorizedAction[];
    governance?: Array<{ action_id?: string; state?: string; requires_approval?: boolean }>;
  }>("default");

  const status = useProjectionStatus();
  const isLive = shouldRenderView(status);

  const context = useMemo<WorkOODAContext | null>(() => {
    if (!data || !isLive) return null;

    // Find the Work entity
    const allEntities = Object.values(
      (data as Record<string, AuthorizedSpineEntity[]>)
    ).flat() as AuthorizedSpineEntity[];
    const workEntity = allEntities.find((e) => e.id === workId);
    if (!workEntity) return null;

    // Derive business context from signals affecting this entity
    const relatedSignals = (data.signals ?? []).filter(
      (s) => s.entity_id === workId
    );

    return {
      workId,
      projectionId: "default",
      businessContext: {
        goals: [], // Populated when SharedWorkbench includes business_goals
        kpis: [],
        signals: relatedSignals,
        priorities: [],
      },
      currentState: {
        status: workEntity.status,
        stage: String(workEntity.metadata?.stage ?? ""),
        assignee: String(workEntity.metadata?.assignee ?? ""),
        priority: String(workEntity.metadata?.priority ?? ""),
        dueDate: String(workEntity.metadata?.due_date ?? ""),
        metadata: workEntity.metadata as Record<string, unknown>,
      },
      evidence: [], // Populated from provenance
      capabilities: data.capabilities ?? [],
      actions: data.actions ?? [],
      governance: (data.governance ?? []).map((g) => ({
        actionId: g.action_id ?? "",
        state: g.state ?? "unknown",
        requiresApproval: g.requires_approval ?? false,
      })),
    };
  }, [data, isLive, workId]);

  return <>{children(context, isLive)}</>;
}

// ─── Convenience: OODA action types ─────────────────────────────────────────

export type OODAPhase = "observe" | "orient" | "decide" | "act";

export interface OODAProposal {
  phase: OODAPhase;
  workId: string;
  projectionId: string;
  proposal: string;
  capabilityId?: string;
  governedCommand?: string;
  evidence: string[];
  timestamp: string;
}

/**
 * Create a CapabilityIntent from an OODA proposal.
 * This is the bridge between the OODA loop and the execution plane.
 */
export function createCapabilityIntent(proposal: OODAProposal) {
  return {
    type: "CapabilityIntent" as const,
    workId: proposal.workId,
    projectionId: proposal.projectionId,
    capabilityId: proposal.capabilityId,
    governedCommand: proposal.governedCommand,
    evidence: proposal.evidence,
    proposal: proposal.proposal,
    timestamp: proposal.timestamp,
  };
}