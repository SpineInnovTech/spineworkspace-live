/**
 * Federated Projection Engine & Multi-Path Execution
 *
 * Implements the Spine Network Multi-Path Execution Model:
 * - Path A: Live Host Capability (host-native connectors, MCP tools, provider APIs; NO loader, NO fabric write)
 * - Path B: Spine Fabric (canonical entities, relationships, memory, projections)
 * - Path C: Intelligence & Retrieval (ACIE, hybrid search, context assembly, evidence retrieval)
 * - Path D: Governed Execution (Route A: Host-Mediated vs Route B: Spine-Managed via Hermes)
 *
 * Coordinates parallel human and multi-AI execution on a shared workItemId
 * with optimistic concurrency and policy-based conflict resolution.
 */

import type {
  ProjectionRequest,
  FederatedProjectionResponse,
  FederatedSliceEvidence,
  ParallelWorkItemContext,
  WorkContribution,
  GovernedExecutionRoutePlan,
  DualPathExecutionRoute,
  SupportedHostType,
} from "@spineworkspace/contracts";

// ─── Registered Dual-Path Capability Routes ─────────────────────────────────

export const DUAL_PATH_CAPABILITY_ROUTES: Record<string, DualPathExecutionRoute> = {
  "email.message.list": {
    capabilityId: "email.message.list",
    resourceType: "email.message",
    preferredRoute: "host_mediated",
    fallbackRoute: "spine_managed",
    traits: ["tenantScoped", "readOnly", "liveFetch"],
    hostDelegationPermitted: true,
  },
  "calendar.event.list": {
    capabilityId: "calendar.event.list",
    resourceType: "calendar.event",
    preferredRoute: "host_mediated",
    fallbackRoute: "spine_managed",
    traits: ["tenantScoped", "readOnly", "liveFetch"],
    hostDelegationPermitted: true,
  },
  "crm.account.update": {
    capabilityId: "crm.account.update",
    resourceType: "crm.account",
    preferredRoute: "host_mediated",
    fallbackRoute: "spine_managed",
    traits: ["tenantScoped", "approvalRequired", "sourceReadback", "reconciliationRequired"],
    hostDelegationPermitted: true,
  },
  "crm.account.read": {
    capabilityId: "crm.account.read",
    resourceType: "crm.account",
    preferredRoute: "host_mediated",
    fallbackRoute: "spine_managed",
    traits: ["tenantScoped", "readOnly", "liveFetch"],
    hostDelegationPermitted: true,
  },
  "spine.proof.echo": {
    capabilityId: "spine.proof.echo",
    resourceType: "canary.probe",
    preferredRoute: "spine_managed",
    traits: ["tenantScoped", "readOnly"],
    hostDelegationPermitted: false,
  },
};

// ─── Federated Projection Planner ───────────────────────────────────────────

export interface ProjectedSliceSpec {
  sliceId: string;
  componentKey: string;
  source: "host_capability" | "managed_connection" | "spine_fabric" | "context_retrieval";
  providerOrHost: string;
  requiresFabricWrite: boolean;
  resolver: () => Promise<unknown>;
}

export interface FederatedProjectionOptions {
  liveHostResolver?: (capabilityId: string) => Promise<unknown>;
  sliceResolvers?: Record<string, () => Promise<unknown>>;
}

/**
 * Builds the parallel resolution plan for a requested view.
 * Slices define their independent source (Live Host, Spine Fabric, or ACIE Retrieval).
 */
export function planViewProjections(
  request: ProjectionRequest,
  liveHostResolverOrOptions?:
    | ((capabilityId: string) => Promise<unknown>)
    | FederatedProjectionOptions
): ProjectedSliceSpec[] {
  const options: FederatedProjectionOptions =
    typeof liveHostResolverOrOptions === "function"
      ? { liveHostResolver: liveHostResolverOrOptions }
      : liveHostResolverOrOptions || {};
  const liveHostResolver = options.liveHostResolver;
  const sliceResolvers = options.sliceResolvers;

  const { viewId, resourceType } = request;
  const slices: ProjectedSliceSpec[] = [];

  if (viewId === "communications.inbox" || resourceType === "email.message") {
    // Path A: Live Host Capability (Direct live email reading without Fabric ingestion)
    slices.push({
      sliceId: "slice_live_inbox_messages",
      componentKey: "inbox_stream",
      source: "host_capability",
      providerOrHost: "ChatGPT (Host Native) / Gmail",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.["slice_live_inbox_messages"]) {
          return await sliceResolvers["slice_live_inbox_messages"]();
        }
        if (liveHostResolver) {
          return await liveHostResolver("email.message.list");
        }
        // Zero fabrication: return empty messages array when no live provider is bound
        return [];
      },
    });

    // Path B: Persistent Business Context (Account entity & SLA from Spine Fabric)
    slices.push({
      sliceId: "slice_fabric_account_anchor",
      componentKey: "account_context",
      source: "spine_fabric",
      providerOrHost: "Spine Fabric (Neon/D1)",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.["slice_fabric_account_anchor"]) {
          return await sliceResolvers["slice_fabric_account_anchor"]();
        }
        // Zero fabrication: report unbound status rather than fake company records
        return {
          status: "unbound",
          message: "No live account anchor bound. Connect CRM or Spine Fabric.",
        };
      },
    });
  } else if (viewId === "account.360" || resourceType === "crm.account") {
    // Multi-Path Account 360 Composed Operational View:
    // Path B: Canonical Account Context (Fabric)
    slices.push({
      sliceId: "slice_fabric_account_master",
      componentKey: "account_identity",
      source: "spine_fabric",
      providerOrHost: "Spine Fabric (Neon)",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.["slice_fabric_account_master"]) {
          return await sliceResolvers["slice_fabric_account_master"]();
        }
        return {
          status: "unbound",
          message: "No canonical account record bound.",
        };
      },
    });

    // Path A: Live CRM Opportunity details (Live Host / Provider read)
    slices.push({
      sliceId: "slice_live_crm_opportunity",
      componentKey: "active_opportunity",
      source: "host_capability",
      providerOrHost: "Salesforce CRM (Live Capability)",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.["slice_live_crm_opportunity"]) {
          return await sliceResolvers["slice_live_crm_opportunity"]();
        }
        if (liveHostResolver) {
          return await liveHostResolver("crm.account.read");
        }
        return {
          status: "unbound",
          message: "No live CRM opportunity bound.",
        };
      },
    });

    // Path C: ACIE / RAG Knowledge & Risk Synthesis
    slices.push({
      sliceId: "slice_acie_risk_synthesis",
      componentKey: "contract_analysis",
      source: "context_retrieval",
      providerOrHost: "ACIE / Knowledge RAG",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.["slice_acie_risk_synthesis"]) {
          return await sliceResolvers["slice_acie_risk_synthesis"]();
        }
        return {
          status: "unbound",
          keyRisks: [],
          evidenceRefs: [],
          confidence: 0,
          message: "No ACIE knowledge synthesis available.",
        };
      },
    });

    // Path B: Historical Decisions and Commitments from Spine Continuity
    slices.push({
      sliceId: "slice_fabric_commitments",
      componentKey: "historical_commitments",
      source: "spine_fabric",
      providerOrHost: "Spine Fabric (D1 / Org Memory)",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.["slice_fabric_commitments"]) {
          return await sliceResolvers["slice_fabric_commitments"]();
        }
        return [];
      },
    });
  } else {
    // Default generic multi-path fallback
    slices.push({
      sliceId: `slice_fabric_${viewId}`,
      componentKey: "primary_content",
      source: "spine_fabric",
      providerOrHost: "Spine Fabric",
      requiresFabricWrite: false,
      resolver: async () => {
        if (sliceResolvers?.[`slice_fabric_${viewId}`]) {
          return await sliceResolvers[`slice_fabric_${viewId}`]();
        }
        return {
          viewId,
          resourceType,
          status: "available",
        };
      },
    });
  }

  return slices;
}

/**
 * Executes a federated projection request concurrently across all operating paths.
 */
export async function executeFederatedProjection(
  request: ProjectionRequest,
  liveHostResolverOrOptions?:
    | ((capabilityId: string) => Promise<unknown>)
    | FederatedProjectionOptions
): Promise<FederatedProjectionResponse> {
  const specs = planViewProjections(request, liveHostResolverOrOptions);

  function isSliceUnbound(data: unknown): boolean {
    if (data === null || data === undefined) return true;
    if (typeof data === "object" && data !== null) {
      if ("status" in data && (data as { status?: string }).status === "unbound") {
        return true;
      }
    }
    return false;
  }

  // Parallel resolution of all slices — no path blocks another
  const settled = await Promise.allSettled(
    specs.map(async (spec) => {
      const data = await spec.resolver();
      const unbound = isSliceUnbound(data);
      const evidence: FederatedSliceEvidence = {
        sliceId: spec.sliceId,
        componentKey: spec.componentKey,
        source: spec.source,
        providerOrHost: spec.providerOrHost,
        freshness:
          spec.source === "host_capability"
            ? "live"
            : spec.source === "context_retrieval"
            ? "cached"
            : "canonical_reconciled",
        observedAt: new Date().toISOString(),
        verified: !unbound,
        evidenceState: unbound ? "declared" : "readback_verified",
        requiresFabricWrite: spec.requiresFabricWrite,
        data,
      };
      return evidence;
    })
  );

  const slices: FederatedSliceEvidence[] = settled.map((res, index) => {
    if (res.status === "fulfilled") {
      return res.value;
    }
    const spec = specs[index];
    return {
      sliceId: spec.sliceId,
      componentKey: spec.componentKey,
      source: spec.source,
      providerOrHost: spec.providerOrHost,
      freshness: "cached",
      observedAt: new Date().toISOString(),
      verified: false,
      evidenceState: "failed",
      requiresFabricWrite: false,
      data: null,
      error: res.reason instanceof Error ? res.reason.message : String(res.reason),
    };
  });

  const allVerified = slices.every((s) => s.verified && !s.error);
  const pureFallback = slices.every((s) => !s.verified && !s.error);
  const completeness = allVerified ? "complete" : pureFallback ? "fallback" : "partial";

  return {
    viewId: request.viewId,
    resourceType: request.resourceType,
    composedAt: new Date().toISOString(),
    executionStrategy: request.execution?.strategy || "adaptive",
    slices,
    completeness,
    continuityContext: {
      workItemId: `work_${request.viewId.replace(/\./g, "_")}`,
      contextId: `ctx_${request.resourceType}`,
      contextVersion: "v1.4",
    },
  };
}

// ─── Parallel AI Execution & Concurrency Coordination ───────────────────────

/**
 * Coordinates concurrent human and multi-AI contributions to a shared work item.
 * Enforces optimistic concurrency checks and policy-based conflict resolution.
 */
export function coordinateParallelWork(
  context: ParallelWorkItemContext,
  contribution: WorkContribution
): {
  success: boolean;
  updatedContext: ParallelWorkItemContext;
  conflict?: {
    conflictId: string;
    fieldPaths: string[];
    competingParticipantIds: string[];
  };
} {
  // 1. Check optimistic concurrency version
  if (contribution.concurrencyVersion === context.currentVersion) {
    // Clean sequential update on head version
    const updatedContext: ParallelWorkItemContext = {
      ...context,
      currentVersion: context.currentVersion + 1,
      contributions: [...context.contributions, contribution],
    };
    return { success: true, updatedContext };
  }

  // 2. Concurrency drift detected: contribution is based on a stale version
  if (context.conflictResolutionPolicy === "merge_compatible") {
    // Check if the modified keys in patch collide with recent contributions
    const recentPatches = context.contributions
      .filter((c) => c.concurrencyVersion >= contribution.concurrencyVersion)
      .map((c) => c.patch);

    const staleKeys = Object.keys(contribution.patch);
    const conflictingKeys: string[] = [];

    for (const key of staleKeys) {
      for (const p of recentPatches) {
        if (key in p) {
          conflictingKeys.push(key);
        }
      }
    }

    if (conflictingKeys.length === 0) {
      // Compatible non-overlapping patch: auto-merge safely
      const updatedContext: ParallelWorkItemContext = {
        ...context,
        currentVersion: context.currentVersion + 1,
        contributions: [...context.contributions, contribution],
      };
      return { success: true, updatedContext };
    }

    // Overlapping collision detected
    const conflictId = `conf_${Math.random().toString(36).substring(2, 9)}`;
    const updatedContext: ParallelWorkItemContext = {
      ...context,
      unresolvedConflicts: [
        ...(context.unresolvedConflicts || []),
        {
          conflictId,
          competingParticipantIds: [
            ...context.contributions
              .filter((c) => c.concurrencyVersion >= contribution.concurrencyVersion)
              .map((c) => c.participantId),
            contribution.participantId,
          ],
          fieldPaths: conflictingKeys,
          resolution: "pending_review",
        },
      ],
    };

    return {
      success: false,
      updatedContext,
      conflict: {
        conflictId,
        fieldPaths: conflictingKeys,
        competingParticipantIds: [contribution.participantId],
      },
    };
  }

  // Fallback for human_review_required
  const conflictId = `conf_${Math.random().toString(36).substring(2, 9)}`;
  return {
    success: false,
    updatedContext: {
      ...context,
      unresolvedConflicts: [
        ...(context.unresolvedConflicts || []),
        {
          conflictId,
          competingParticipantIds: [contribution.participantId],
          fieldPaths: Object.keys(contribution.patch),
          resolution: "pending_review",
        },
      ],
    },
    conflict: {
      conflictId,
      fieldPaths: Object.keys(contribution.patch),
      competingParticipantIds: [contribution.participantId],
    },
  };
}

// ─── Dual-Path Governed Execution Routing ───────────────────────────────────

/**
 * Plans a governed capability execution across Route A (Host-Mediated) or Route B (Spine-Managed).
 * Consequential actions require approval; execution results reconcile into Spine Fabric.
 */
export function planGovernedExecutionRoute(
  capabilityId: string,
  inputPayload: Record<string, unknown>,
  hostContext?: {
    preferredHost?: SupportedHostType;
    hostExposesTool?: boolean;
    governanceApprovalId?: string;
  }
): GovernedExecutionRoutePlan {
  const route = DUAL_PATH_CAPABILITY_ROUTES[capabilityId];
  const approvalId = hostContext?.governanceApprovalId || `gov_plan_${Date.now().toString(36)}`;

  // If host explicitly exposes the tool and host delegation is permitted -> Route A (Host-Mediated)
  if (
    route?.preferredRoute === "host_mediated" &&
    route.hostDelegationPermitted &&
    hostContext?.hostExposesTool &&
    hostContext.preferredHost
  ) {
    return {
      routeType: "host_mediated",
      capabilityId,
      targetHost: hostContext.preferredHost,
      hostToolName: capabilityId.replace(/\./g, "_"),
      inputPayload,
      governanceApprovalId: approvalId,
      observationRequired: true,
      reconciliationTarget: "spine_fabric",
    };
  }

  // Otherwise -> Route B (Spine-Managed via Hermes)
  return {
    routeType: "spine_managed",
    capabilityId,
    hermesAdapterId: `adapter_${capabilityId.split(".")[0] || "spine"}`,
    connectorBindingId: `binding_${capabilityId.replace(/\./g, "_")}`,
    inputPayload,
    governanceApprovalId: approvalId,
    sourceReadbackRequired: true,
    reconciliationTarget: "spine_fabric",
  };
}
