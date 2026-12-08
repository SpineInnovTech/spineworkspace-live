import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
import { createTraceId } from "@spineworkspace/projection-contracts";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { callPlatform, platformReply } from "@/lib/server/platform-api";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/v1/workspace/discovery
 *
 * This route used to compute the projection itself: navigation from a local
 * config array, capabilities from feature flags, `entitlement` hardcoded to
 * 'growth', connectors from a local store. That made the Platform app a second
 * projection authority, which Architecture §16.7 forbids outright — "no product
 * deployment becomes a second Fortress, connector runtime, credential store,
 * canonical database, projection authority or provider-execution path."
 *
 * It now forwards to the Gateway and adapts the response. The Gateway decides
 * navigation, visibility and capability; this handler only reshapes the result
 * into the `WorkspaceDiscoveryProjection` that existing Platform components
 * consume.
 *
 * The adapter is temporary. The correct end state is Platform consuming
 * `PlatformResponse<WorkspaceDiscoveryResponse>` directly and this route
 * disappearing, but that is a change to every consumer and does not belong in
 * the same commit as removing the duplicate authority.
 */

/** Shape returned by `services/gateway/src/platform-discovery.ts`. */
interface GatewayNavigationItem {
  id: string;
  label: string;
  icon?: string;
  route: string;
  visibility: "visible" | "hidden" | "disabled";
  access: "read" | "operate" | "admin";
  badge?: { value: number; severity?: string };
  reasonDisabled?: string;
}

interface GatewayDiscoveryEnvelope {
  contractVersion: string;
  traceId: string;
  tenantId: string;
  workspaceId: string;
  generatedAt: string;
  state: "ready" | "partial" | "degraded" | "pending";
  errors?: Record<string, string>;
  data: {
    navigation: { id: string; label: string; items: GatewayNavigationItem[] }[];
    connectors: { available: number; connected: number; degraded: number; syncRunning: number };
    connectedTools?: { id: string; name?: string; status: string; capabilityIds?: string[] }[];
    capabilities: { id: string; title: string; access: string }[];
    continuity: { freshness: string; lastHydratedAt?: string; contextAvailable: boolean };
  };
}

function discoveryGatewayBase(): string | null {
  const value = process.env.IW_GATEWAY_URL ?? process.env.GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL;
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : null;
}

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (actor?.via !== "session" || !actor.workspaceId) {
    return platformReply(request, { error: "Unauthorized", schemaVersion: "1.0" }, 401);
  }

  const base = discoveryGatewayBase();
  if (!base) {
    // Fail closed. Falling back to locally computed navigation is what made
    // this a second authority in the first place.
    return platformReply(
      request,
      {
        error: "gateway_not_configured",
        detail:
          "IW_GATEWAY_URL is not set. Discovery is owned by the Gateway and is not computed locally.",
        schemaVersion: "1.0",
      },
      503
    );
  }

  const credential = await getGatewaySessionCredential(request);
  const authorization = credential ? `Bearer ${credential}` : null;
  if (!authorization?.startsWith("Bearer ")) {
    return platformReply(request, { error: "Unauthorized" }, 401);
  }
  const scopeKey = boardScopeKey({
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    userId: actor.userId,
  });
  if (request.headers.get(BOARD_SCOPE_HEADER) !== scopeKey) {
    return platformReply(request, { error: "workspace_changed", schemaVersion: "1.0" }, 409);
  }

  let envelope: GatewayDiscoveryEnvelope;
  try {
    const upstream = await callPlatform(
      request,
      {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        userId: actor.userId,
        profile: actor.profile,
      },
      { base, authorization },
      { method: "GET", path: "/api/v1/workspace/discovery", timeoutMs: 8_000, json: false }
    );

    if (!upstream.ok) {
      return platformReply(
        request,
        { error: "discovery_unavailable", status: upstream.status, schemaVersion: "1.0" },
        upstream.status === 401 || upstream.status === 403 ? upstream.status : 502
      );
    }

    envelope = (await upstream.json()) as GatewayDiscoveryEnvelope;
  } catch {
    return platformReply(request, { error: "discovery_unreachable", schemaVersion: "1.0" }, 502);
  }

  if (envelope?.tenantId !== actor.tenantId || envelope.workspaceId !== actor.workspaceId) {
    return platformReply(
      request,
      { error: "Discovery did not match the current workspace.", schemaVersion: "1.0" },
      502
    );
  }

  if (!Array.isArray(envelope.data?.navigation) || !Array.isArray(envelope.data.capabilities) ||
      envelope.data.navigation.some((section) => !Array.isArray(section?.items)) ||
      (envelope.data.connectedTools != null && !Array.isArray(envelope.data.connectedTools))) {
    return platformReply(request, { error: "Discovery returned an incomplete projection." }, 502);
  }

  const navigation = envelope.data.navigation.flatMap((section) =>
    section.items
      .filter((item) => item.visibility !== "hidden")
      .map((item) => ({
        id: item.id,
        label: item.label,
        href: item.route,
        icon: item.icon ?? "Circle",
        profiles: [] as string[],
        // The Gateway already decided. This handler does not re-derive it.
        enabled: item.visibility === "visible",
        badge: item.badge?.value ?? null,
      }))
  );

  const capabilities = envelope.data.capabilities.map((capability) => ({
    id: capability.id,
    label: capability.title,
    enabled: true,
    reason: undefined,
  }));

  const projection: WorkspaceDiscoveryProjection = {
    schemaVersion: "1.0",
    tenantId: envelope.tenantId,
    workspaceId: envelope.workspaceId,
    userId: actor.userId,
    role:
      actor.profile === "admin"
        ? "admin"
        : actor.profile === "operator"
          ? "owner"
          : actor.profile === "integrator"
            ? "member"
            : actor.profile === "analyst"
              ? "analyst"
              : "guest",
    profile: actor.profile,
    // Entitlement is owned by the Tenancy service and is not something this
    // handler may assert, so it is reported as unknown until that resolution
    // exists upstream.
    entitlement: "unknown",
    // Carry the Gateway's own health verdict. Dropping it made a degraded
    // projection look like a healthy, empty workspace.
    state: envelope.state,
    ...(envelope.errors && Object.keys(envelope.errors).length > 0
      ? { errors: envelope.errors }
      : {}),
    navigation,
    capabilities,
    // Per-provider connections as the Gateway resolved them. The Gateway
    // envelope does not report reuse eligibility or last sync for these
    // rows, so those fields stay absent rather than being invented here.
    connectors: (envelope.data.connectedTools ?? []).map((tool) => ({
      provider: tool.id,
      status:
        tool.status === "active"
          ? ("connected" as const)
          : tool.status === "revoked"
            ? ("revoked" as const)
            : ("error" as const),
    })),
    connectorCounts: envelope.data.connectors ?? undefined,
    freshUntil: new Date(Date.now() + 60 * 1000).toISOString(),
    sequence: 0,
    traceId: envelope.traceId ?? createTraceId(),
  } as WorkspaceDiscoveryProjection;

  return platformReply(request, projection);
}
