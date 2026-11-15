import { NextResponse,  type NextRequest } from "next/server";
import { gatewayFetch, GatewayError, getTenantId } from "@/lib/gateway/proxy";
import { ONBOARDING_COOKIE, decodeOnboardingState} from "@/lib/onboarding/server-state";
import { createTraceId } from "@/lib/trace";
import type {
  WorkspaceDiscoveryResponse, 
  ConnectorProjection,
  ConnectorSyncStatus,
  OnboardingHydrationState, 
  SignalSummary,
  TwinProposalSummary} from "@/lib/platform/types";

/**
 * GET /api/platform/v1/workspace
 *
 * Workspace Discovery — the single post-activation read model.
 *
 * Composition order (per CANON §Workspace Discovery):
 *   Authenticated principal
 *   → tenant and workspace resolution
 *   → connector installations / sync health
 *   → onboarding hydration state
 *   → Spine entity and relationship summaries
 *   → active signals and pending proposals
 *   → continuity/memory summaries
 *   → policy and capability availability
 *   → one typed WorkspaceDiscoveryResponse
 *
 * The frontend must NOT aggregate these sources itself.
 * Tenant identity is derived from the authenticated session, never from
 * client-supplied query parameters or headers.
 */

export async function GET(request: NextRequest) {
  const correlationId =
    request.headers.get("x-correlation-id") || request.headers.get("x-trace-id") || createTraceId();

  const missing: string[] = [];

  /* ---- Phase A: Authenticated principal + tenant resolution ---- */
  let tenantId = "";
  try {
    tenantId = await getTenantId();
  } catch (e) {
    if (e instanceof GatewayError && (e.status === 401 || e.status === 403 || e.status === 503)) {
      return NextResponse.json(
        { error: e.message, code: e.status === 401 ? "UNAUTHENTICATED" : "TENANT_REQUIRED" },
        { status: e.status === 503 ? 503 : e.status }
      );
    }
    throw e;
  }

  let principalName = "Workspace";
  try {
    const me = await gatewayFetch<{
      user?: { name?: string; email?: string; id?: string };
      name?: string;
      email?: string;
    }>("/api/v1/auth/me", {
      headers: { "x-correlation-id": correlationId },
    });
    principalName =
      me?.user?.name ||
      me?.user?.email ||
      me?.name ||
      me?.email ||
      "Workspace";
  } catch (_e) {
    missing.push("principal");
  }

  /* ---- Phase B: Connector state (sync ≠ hydration) ---- */
  let connectors: ConnectorProjection[] = [];
  try {
    const catalog = await gatewayFetch<
      Array<{
        id: string;
        provider: string;
        displayName: string;
        status: ConnectorSyncStatus;
        lastSync?: string;
        hydrationState?: OnboardingHydrationState;
        hydratedEntityCount?: number;
        hydratedAt?: string;
        capabilities?: string[];
      }>
    >("/api/v1/connectors/catalog", {
      headers: { "x-correlation-id": correlationId },
    });

    connectors = catalog.map((c) => ({
      id: c.id,
      provider: c.provider,
      displayName: c.displayName,
      syncStatus: normalizeSyncStatus(c.status),
      onboarding: {
        hydrationState: c.hydrationState ?? "not_started",
        creamy: c.hydrationState === "ready",
        hydratedEntityCount: c.hydratedEntityCount,
        hydratedAt: c.hydratedAt,
      },
      capabilities: c.capabilities ?? [],
    }));
  } catch (_e) {
    missing.push("connectors");
  }

  /* ---- Phase C: Onboarding hydration from signed cookie (fail-closed) ---- */
  let onboarding: WorkspaceDiscoveryResponse["workspace"]["onboarding"] = {
    complete: false,
    creamy: false,
    hydrationState: "not_started",
  };
  try {
    const cookieValue = request.cookies.get(ONBOARDING_COOKIE)?.value;
    const decoded = await decodeOnboardingState(cookieValue);
    if (decoded?.completed) {
      const profile = decoded.profile ?? {};
      const creamy = profile.creamy === true;
      const hydratedAt = typeof profile.hydratedAt === "string" ? profile.hydratedAt : undefined;
      onboarding = {
        complete: true,
        creamy,
        hydrationState: creamy ? "ready" : hydratedAt ? "partial" : "not_started",
        hydratedAt,
      };
    }
  } catch {
    missing.push("onboarding-state");
  }

  /* ---- Phase D: Spine entity counts ---- */
  let spine: WorkspaceDiscoveryResponse["spine"] = {
    entityCounts: {},
    relationshipCount: 0,
    freshness: "unknown",
  };
  try {
    const workbenchData = await gatewayFetch<{
      overview?: { entity_counts?: Record<string, number>; updated_at?: string };
      activities?: unknown[];
      signals?: unknown[];
      knowledge?: unknown[];
      memories?: unknown[];
      provenance?: { readAt?: string };
    }>("/api/v1/spine/workbench", {
      headers: { "x-correlation-id": correlationId },
    });
    const entityCounts = workbenchData?.overview?.entity_counts ?? {
      activities: workbenchData?.activities?.length ?? 0,
      signals: workbenchData?.signals?.length ?? 0,
      knowledge: workbenchData?.knowledge?.length ?? 0,
      memories: workbenchData?.memories?.length ?? 0,
    };
    const lastIngestedAt =
      workbenchData?.overview?.updated_at || workbenchData?.provenance?.readAt;
    spine = {
      entityCounts,
      relationshipCount: 0,
      asOf: lastIngestedAt,
      freshness: lastIngestedAt
        ? isFresh(lastIngestedAt)
          ? "fresh"
          : "stale"
        : "unknown",
    };
  } catch {
    missing.push("spine");
  }

  /* ---- Phase E: Governance summary ---- */
  let governance: WorkspaceDiscoveryResponse["governance"] = {
    pendingApprovalCount: 0,
    source: "unavailable",
  };
  try {
    const g = await gatewayFetch<{
      pendingApprovalCount?: number;
      pending?: number;
      activePolicyCount?: number;
    }>("/api/v1/workbench/approvals/summary", {
      headers: { "x-correlation-id": correlationId },
    });
    governance = {
      pendingApprovalCount: g.pendingApprovalCount ?? g.pending ?? 0,
      source: "canonical",
    };
  } catch {
    missing.push("governance");
  }

  /* ---- Phase F: Signals ---- */
  let signals: WorkspaceDiscoveryResponse["signals"] = {
    items: [],
    source: "unavailable",
    activeCount: 0,
  };
  try {
    const sigRes = await gatewayFetch<{
      data?: Array<{
        signal_id?: string;
        signal_type?: string;
        severity?: string;
        status?: string;
        domain?: string;
        first_seen_at?: string;
        last_seen_at?: string;
      }>;
    }>("/api/v1/spine/signals", {
      headers: { "x-correlation-id": correlationId },
    });
    const rawSigs = Array.isArray(sigRes?.data) ? sigRes.data : [];
    const mappedSigs: SignalSummary[] = rawSigs.map((s) => ({
      id: s.signal_id || "",
      type: s.signal_type || "unknown",
      message: `${s.signal_type || "Signal"}: ${s.domain || "account"} (${s.status || "active"})`,
      severity:
        s.severity === "critical" || s.severity === "high"
          ? "error"
          : s.severity === "medium"
            ? "warning"
            : "info",
    }));
    signals = {
      items: mappedSigs,
      source: "canonical",
      activeCount: mappedSigs.length,
    };
  } catch {
    missing.push("signals");
  }

  /* ---- Phase G: Proposals (P0B will enrich with full TwinProposal) ---- */
  let proposals: WorkspaceDiscoveryResponse["proposals"] = {
    items: [],
    source: "unavailable",
  };
  try {
    const p = await gatewayFetch<{
      data?: Array<{
        work_id?: string;
        title?: string;
        status?: string;
        priority?: string;
        created_at?: string;
      }>;
    }>("/api/v1/spine/work?mine=true", {
      headers: { "x-correlation-id": correlationId },
    });
    const rawWorks = Array.isArray(p?.data) ? p.data : [];
    const mappedWorks: TwinProposalSummary[] = rawWorks.map((w) => ({
      id: w.work_id || "",
      title: w.title || "Proposed Work Item",
      status:
        w.status === "completed" || w.status === "verified"
          ? "executed"
          : w.status === "approved"
            ? "approved"
            : w.status === "cancelled"
              ? "rejected"
              : "pending",
    }));
    proposals = { items: mappedWorks, source: "canonical" };
  } catch {
    missing.push("proposals");
  }

  /* ---- Phase H: Capabilities ---- */
  let capabilities: WorkspaceDiscoveryResponse["capabilities"] = {
    items: [],
    source: "unavailable",
  };
  try {
    const caps = await gatewayFetch<Array<{ id: string; name: string; surface?: string }>>(
      "/api/v1/capabilities",
      { headers: { "x-correlation-id": correlationId } }
    );
    capabilities = {
      items: (caps ?? []).map((c) => ({ id: c.id, name: c.name, surface: c.surface ?? "unknown" })),
      source: "canonical",
    };
  } catch {
    missing.push("capabilities");
  }

  /* ---- Compose typed response ---- */
  const response: WorkspaceDiscoveryResponse = {
    version: "v1",
    generatedAt: new Date().toISOString(),
    correlationId,

    workspace: {
      id: tenantId,
      tenantId,
      name: principalName,
      lifecyclePhase: onboarding.complete ? "active" : "onboarding",
      onboarding,
    },

    connectors,
    spine,
    proposals,
    signals,
    governance,
    capabilities,

    completeness: {
      status: missing.length === 0 ? "complete" : "partial",
      missing,
    },
  };

  return NextResponse.json(response, {
    headers: {
      "x-correlation-id": correlationId,
      "x-projection-version": "v1",
      "cache-control": "private, max-age=0, must-revalidate",
    },
  });
}

/* ---- Helpers ---- */

function normalizeSyncStatus(raw: string | undefined): ConnectorSyncStatus {
  const VALID: ConnectorSyncStatus[] = [
    "disconnected",
    "pending_auth",
    "connected",
    "syncing_full",
    "syncing_delta",
    "healthy",
    "degraded",
    "reauth_required",
    "error",
  ];
  if (raw && VALID.includes(raw as ConnectorSyncStatus)) return raw as ConnectorSyncStatus;
  // Legacy "syncing_creamy" or unknown → map to syncing_full (transitional adapter)
  if (raw === "syncing_creamy") return "syncing_full";
  return "disconnected";
}

function isFresh(iso: string, maxAgeMs = 24 * 60 * 60 * 1000): boolean {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return false;
  return Date.now() - then < maxAgeMs;
}
