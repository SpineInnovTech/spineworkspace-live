/**
 * Activation Readiness — GET /api/activation/readiness
 *
 * Real projection of workspace-activation state for the authenticated
 * tenant. Every stage derives from persisted, session-scoped evidence —
 * never synthesized from absence:
 *
 *   authentication     — the session itself: /api/v1/auth/me resolves
 *   provider-workspace — connected-ecosystem + host-estate reports (G-19)
 *   spine-binding      — business context is reachable and populated
 *   schema-validation  — a validated, versioned Spine schema is applied (ADR-2026-11-02-01)
 *   agent-activation   — a versioned agent activation + memory boundaries is saved
 *   initial-sync       — hydration job outcomes reported by the loader
 *   operational        — composite of the stages above
 *
 * Unknown stages are returned as "pending" with an explicit "not reported"
 * detail — the absence of evidence is itself the answer.
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { deriveInitialSyncStage, type SyncStatusResponse } from "@/lib/readiness/initial-sync";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const dynamic = "force-dynamic";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

interface Stage {
  id: string;
  label: string;
  status: "complete" | "in-progress" | "blocked" | "pending";
  detail: string;
}

interface DiscoveredSource {
  id: string;
  name: string;
  kind: string;
  via: string;
  status: "inherited" | "available" | "requires-auth";
}

async function call(
  path: string,
  bearer: string,
  correlationId: string
): Promise<Record<string, unknown> | null> {
  try {
    const res = await (await resolveGatewayFetcher())(`${GATEWAY_URL}${path}`, {
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": correlationId,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }
  const correlationId = request.headers.get("x-correlation-id") || getCorrelationId();

  const [me, ecosystem, hostEstate, entities, orgProfile, appliedSchema, activation, syncStatus] =
    await Promise.all([
      call("/api/v1/auth/me", bearer, correlationId),
      call("/api/v1/workbench/connected-ecosystem", bearer, correlationId),
      call("/api/v1/integrations/host-estate", bearer, correlationId),
      call("/api/v1/pipeline/entities?limit=1", bearer, correlationId),
      call("/api/v1/spine/organization/profile", bearer, correlationId),
      call("/api/v1/onboarding/schema", bearer, correlationId),
      call("/api/v1/onboarding/activation", bearer, correlationId),
      call("/api/v1/connectors/sync-status", bearer, correlationId),
    ]);

  const activationRecord = (activation?.record as
    | { version?: number; status?: string; config?: { agents?: unknown[] } }
    | undefined) ?? null;
  const activationActive = activationRecord?.status === "active";

  const schemaRecord = (appliedSchema?.record as
    | { version?: number; status?: string; validation?: { valid?: boolean } }
    | undefined) ?? null;
  const schemaValidated =
    schemaRecord?.status === "validated" && schemaRecord.validation?.valid === true;

  const tenantName =
    ((me?.tenant as Record<string, unknown> | undefined)?.name as string) || null;
  const authenticated = Boolean(me && (me.tenant as Record<string, unknown> | undefined)?.id);

  const integrations = Array.isArray(ecosystem?.integrations)
    ? (ecosystem.integrations as Array<{ provider?: string; health?: string }>)
    : [];
  const connectedProviders = integrations.filter((i) => i.health && i.health !== "disconnected");
  const providers = Array.isArray(ecosystem?.providers) ? (ecosystem.providers as unknown[]) : [];

  const hosts = Array.isArray(hostEstate?.hosts)
    ? (hostEstate.hosts as Array<{ id?: string; state?: string }>)
    : [];
  const reportedHosts = hosts.filter((h) => h.state === "reported");

  const entityTotal = typeof entities?.total === "number" ? entities.total : 0;
  const profile = (orgProfile?.profile as Record<string, unknown> | undefined) ?? null;
  const hasOperatingProfile = Boolean(profile?.profile_id);

  const connectedProviderIds = connectedProviders
    .map((integration) => integration.provider)
    .filter((provider): provider is string => typeof provider === "string" && provider.length > 0);
  const initialSync = deriveInitialSyncStage(
    syncStatus as SyncStatusResponse | null,
    connectedProviderIds
  );

  const stages: Stage[] = [
    {
      id: "authentication",
      label: "Authentication",
      status: authenticated ? "complete" : "pending",
      detail: authenticated
        ? `Signed in via One Access${tenantName ? ` — ${tenantName}` : ""}.`
        : "Session not resolved — sign in via One Access.",
    },
    {
      id: "provider-workspace",
      label: "Provider Workspace",
      status:
        connectedProviders.length > 0 || providers.length > 0
          ? "complete"
          : reportedHosts.length > 0
            ? "in-progress"
            : "pending",
      detail:
        connectedProviders.length > 0 || providers.length > 0
          ? `${connectedProviders.length || providers.length} provider workspace(s) reachable.`
          : reportedHosts.length > 0
            ? `${reportedHosts.length} host(s) reported an estate; no provider workspace connected yet.`
            : "No provider workspace reported — nothing persisted.",
    },
    {
      id: "spine-binding",
      label: "Spine Binding",
      status: entityTotal > 0 ? "complete" : "pending",
      detail:
        entityTotal > 0
          ? `${entityTotal} Spine entit${entityTotal === 1 ? "y" : "ies"} bound to this workspace.`
          : "No Spine entities reported — binding not validated.",
    },
    {
      id: "operating-profile",
      label: "Operating Profile",
      status: hasOperatingProfile ? "complete" : "pending",
      detail: hasOperatingProfile
        ? `Organization profile set (${String(profile?.primary_category ?? "unknown")}).`
        : "No operating profile — goals stay unmeasurable until an owner configures product vs services.",
    },
    {
      id: "schema-validation",
      label: "Schema Validation",
      status: schemaValidated ? "complete" : "pending",
      detail: schemaValidated
        ? `Spine schema v${schemaRecord?.version ?? "?"} applied and validated.`
        : "Not reported — no validated Spine schema applied to this workspace.",
    },
    {
      id: "agent-activation",
      label: "Agent Activation",
      status: activationActive ? "complete" : "pending",
      detail: activationActive
        ? `Activation v${activationRecord?.version ?? "?"} saved — ${
            activationRecord?.config?.agents?.length ?? 0
          } agent(s) active.`
        : "Not reported — no agent activation saved for this workspace.",
    },
    {
      id: "initial-sync",
      label: "Initial Sync",
      ...initialSync,
    },
    {
      id: "operational",
      label: "Operational",
      status: "pending",
      detail: "Pending — completes when all stages above report complete.",
    },
  ];
  const operationalIndex = stages.findIndex((s) => s.id === "operational");
  stages[operationalIndex].status = stages
    .slice(0, operationalIndex)
    .every((s) => s.status === "complete")
    ? "complete"
    : "pending";

  // Discovered sources: real persisted connections + host-reported connectors.
  // "inherited" = activated workspace route; "available" = host reported it.
  const discoveredSources: DiscoveredSource[] = [];
  const seen = new Set<string>();
  for (const p of connectedProviders) {
    if (!p.provider || seen.has(p.provider)) continue;
    seen.add(p.provider);
    discoveredSources.push({
      id: `src_${p.provider}`,
      name: p.provider,
      kind: "Provider",
      via: "Workspace",
      status: "inherited",
    });
  }
  for (const h of reportedHosts) {
    if (!h.id || seen.has(h.id)) continue;
    seen.add(h.id);
    discoveredSources.push({
      id: `host_${h.id}`,
      name: h.id,
      kind: "Host estate",
      via: "Host self-report",
      status: "available",
    });
  }

  return NextResponse.json({
    stages,
    discoveredSources,
    generatedAt: new Date().toISOString(),
    source: authenticated ? "persisted" : "unauthenticated",
  });
}
