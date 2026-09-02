import { NextResponse } from "next/server";
import { gatewayFetch, GatewayError, getTenantId, GATEWAY_URL } from "@/lib/gateway/proxy";
import { ONBOARDING_COOKIE, decodeOnboardingState } from "@/lib/onboarding/server-state";

/**
 * Workspace Discovery Response — minimal viable slice (P0A).
 *
 * Composes tenant-scoped state from:
 *   • One Access principal + tenant resolution
 *   • Connector installations + sync state (separate from onboarding hydration)
 *   • Spine entity counts from canonical read models
 *   • Governance summary (pending approvals, policy decisions)
 *   • Signal continuity summaries
 *   • Onboarding hydration state from signed cookie
 *
 * The frontend consumes one typed result through `useWorkspaceDiscovery()`
 * and renders it according to role, domain, lifecycle, and policy.
 * It must not derive tenant authority from public browser environment
 * variables or construct its own business-truth aggregate.
 */

type ConnectorStatus =
  | "disconnected"
  | "pending_auth"
  | "connected"
  | "syncing_full"
  | "syncing_delta"
  | "healthy"
  | "degraded"
  | "reauth_required"
  | "error";

type OnboardingHydrationState =
  | "not_started"
  | "sampling"
  | "hydrating"
  | "ready"
  | "partial"
  | "failed";

interface ConnectorProjection {
  id: string;
  provider: string;
  displayName: string;
  syncStatus: ConnectorStatus;
  onboarding: {
    hydrationState: OnboardingHydrationState;
    creamy: boolean;
    hydratedEntityCount?: number;
    hydratedAt?: string;
  };
  capabilities: string[];
}

interface SpineState {
  entityCounts: Record<string, number>;
  relationshipCount: number;
  lastIngestedAt?: string;
  freshness: "fresh" | "stale" | "unknown";
}

interface SignalSummary {
  id: string;
  type: string;
  message: string;
  severity: "info" | "warning" | "error";
}

interface PendingProposalSummary {
  id: string;
  title: string;
  status: "pending" | "approved" | "rejected" | "executed" | "failed" | "expired";
  confidence?: number;
}

interface GovernanceSummary {
  pendingApprovalCount: number;
  activePolicyCount: number;
}

interface WorkspaceDiscoveryResponse {
  workspace: {
    id: string;
    tenantId: string;
    name: string;
    lifecyclePhase: string;
    onboarding: {
      complete: boolean;
      creamy: boolean;
      hydratedAt?: string;
    };
  };

  connectors: ConnectorProjection[];

  spine: SpineState;

  proposals: PendingProposalSummary[];

  signals: SignalSummary[];

  governance: GovernanceSummary;

  capabilities: Array<{ id: string; name: string; surface: string }>;

  generatedAt: string;
  projectionVersion: "v1";
}

export async function GET(request: Request) {
  try {
    /* ---- Phase A: Authenticated principal + tenant resolution ---- */
    const tenantId = await getTenantId();
    const principal = await gatewayFetch<{ founder?: string; sales?: string; marketing?: string }>(
      "/api/v1/principal"
    );

    /* ---- Phase B: Connector state (sync separate from onboarding hydration) ---- */
    let connectors: ConnectorProjection[] = [];
    try {
      const connectorCatalog = await gatewayFetch<Array<{
        id: string;
        provider: string;
        displayName: string;
        status: ConnectorStatus;
        lastSync?: string;
        entities?: number;
      }>>("/api/v1/connectors/catalog");
      connectors = connectorCatalog.map((c) => ({
        id: c.id,
        provider: c.provider,
        displayName: c.displayName,
        syncStatus: c.status,
        onboarding: {
          hydrationState: "not_started",
          creamy: false,
          capabilities: [],
        },
        capabilities: [],
      }));
    } catch {
      // If connector catalog is temporarily unavailable, render empty state
      // rather than blocking the workbench load.
    }

    /* ---- Phase C: Onboarding state from signed cookie (fail-closed guard) ---- */
    let onboardingState: { complete: boolean; creamy: boolean; hydratedAt?: string } = {
      complete: false,
      creamy: false,
      hydratedAt: undefined,
    };
    try {
      const cookie = request.cookies.get(ONBOARDING_COOKIE)?.value;
      const decoded = await decodeOnboardingState(cookie?.value);
      if (decoded?.completed) {
        onboardingState = {
          complete: true,
          creamy: decoded.creamy ?? false,
          hydratedAt: decoded.hydratedAt,
        };
      }
    } catch {
      // Fail closed: if cookie is tampered/missing, onboarding stays incomplete.
    }

    /* ---- Phase D: Spine entity counts from read models ---- */
    let spineEntityCounts: Record<string, number> = {};
    try {
      const spineSummary = await gatewayFetch<{ entityCounts: Record<string, number> }>(
        "/api/v1/spine/summary"
      );
      spineEntityCounts = spineSummary.entityCounts;
    } catch {
      // Fallback to zero counts; the workbench will render gracefully.
    }

    /* ---- Phase E: Governance summary ---- */
    let governance: GovernanceSummary = { pendingApprovalCount: 0, activePolicyCount: 0 };
    try {
      const g = await gatewayFetch<{ pendingApprovalCount: number; activePolicyCount: number }>(
        "/api/v1/governance/summary"
      );
      governance = g;
    } catch {
      // Default to zero; UI will show empty state.
    }

    /* ---- Phase F: Signals summary ---- */
    let signals: SignalSummary[] = [];
    try {
      const sigs = await gatewayFetch<SignalSummary[]>("/api/v1/signals");
      signals = sigs;
    } catch {
      // Empty array; UI gracefully shows no active signals.
    }

    /* ---- Phase G: Pending proposals (minimal placeholder; P0B will enrich) ---- */
    let proposals: PendingProposalSummary[] = [];
    try {
      const p = await gatewayFetch<PendingProposalSummary[]>("/api/v1/proposals/pending");
      proposals = p;
    } catch {
      // Empty array; P0B will wire real proposal discovery.
    }

    /* ---- Build the response ---- */
    const response: WorkspaceDiscoveryResponse = {
      workspace: {
        id: tenantId || "ws_default",
        tenantId: tenantId || "tenant_default",
        name: principal?.founder || principal?.sales || principal?.marketing || "IntegrateWise Workbench",
        lifecyclePhase: onboardingState.complete ? "active" : "onboarding",
        onboarding: {
          complete: onboardingState.complete,
          creamy: onboardingState.creamy,
          hydratedAt: onboardingState.hydratedAt,
        },
      },

      connectors,

      spine: {
        entityCounts: spineEntityCounts,
        relationshipCount: 0,
        lastIngestedAt: undefined,
        freshness: "unknown",
      },

      proposals,

      signals,

      governance,

      capabilities: [],

      generatedAt: new Date().toISOString(),
      projectionVersion: "v1",
    };

    return NextResponse.json(response, {
      headers: {
        // Cache: short term, but must revalidate on tenant context change.
        // The frontend `useWorkspaceDiscovery()` hook should add a
        // `revalidate` token or depend on the tenant/workspace context
        // changing to trigger a refresh.
        "x-projection-version": "v1",
      },
    });
  } catch (error: any) {
    console.error("[Workspace Discovery] unhandled error:", error);
    // Return a minimal viable error response rather than 500, so the workbench
    // can render a graceful degraded state instead of a hard failure.
    return NextResponse.json(
      {
        workspace: {
          id: "ws_error",
          tenantId: "tenant_default",
          name: "IntegrateWise Workbench",
          lifecyclePhase: "error",
          onboarding: { complete: false, creamy: false, hydratedAt: undefined },
        },
        connectors: [],
        spine: { entityCounts: {}, relationshipCount: 0, lastIngestedAt: undefined, freshness: "unknown" },
        proposals: [],
        signals: [],
        governance: { pendingApprovalCount: 0, activePolicyCount: 0 },
        capabilities: [],
        generatedAt: new Date().toISOString(),
        projectionVersion: "v1",
      },
      { status: 200 }
    );
  }
}