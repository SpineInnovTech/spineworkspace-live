import { NextResponse } from "next/server";

import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
import { createTraceId } from "@spineworkspace/projection-contracts";

import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } as const;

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
    capabilities: { id: string; title: string; access: string }[];
    continuity: { freshness: string; lastHydratedAt?: string; contextAvailable: boolean };
  };
}

function gatewayBaseUrl(): string | null {
  const value = process.env.IW_GATEWAY_URL ?? process.env.GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL;
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : null;
}

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (actor?.via !== "session" || !actor.workspaceId) {
    return NextResponse.json(
      { error: "Unauthorized", schemaVersion: "1.0" },
      { status: 401, headers: NO_STORE }
    );
  }

  const base = gatewayBaseUrl();
  if (!base) {
    // Fail closed. Falling back to locally computed navigation is what made
    // this a second authority in the first place.
    return NextResponse.json(
      {
        error: "gateway_not_configured",
        detail:
          "IW_GATEWAY_URL is not set. Discovery is owned by the Gateway and is not computed locally.",
        schemaVersion: "1.0",
      },
      { status: 503, headers: NO_STORE }
    );
  }

  const credential = await getGatewaySessionCredential();
  const authorization = credential ? `Bearer ${credential}` : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  let envelope: GatewayDiscoveryEnvelope;
  try {
    const upstream = await fetch(`${base}/api/v1/workspace/discovery`, {
      headers: { authorization, "x-tenant-id": actor.tenantId },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "discovery_unavailable", status: upstream.status, schemaVersion: "1.0" },
        { status: upstream.status === 401 || upstream.status === 403 ? upstream.status : 502, headers: NO_STORE }
      );
    }

    envelope = (await upstream.json()) as GatewayDiscoveryEnvelope;
  } catch {
    return NextResponse.json(
      { error: "discovery_unreachable", schemaVersion: "1.0" },
      { status: 502, headers: NO_STORE }
    );
  }

  if (envelope?.tenantId !== actor.tenantId || envelope.workspaceId !== actor.workspaceId) {
    return NextResponse.json(
      { error: "Discovery did not match the current workspace.", schemaVersion: "1.0" },
      { status: 502, headers: NO_STORE }
    );
  }

  if (!Array.isArray(envelope.data?.navigation) || !Array.isArray(envelope.data.capabilities) ||
      envelope.data.navigation.some((section) => !Array.isArray(section?.items))) {
    return NextResponse.json({ error: "Discovery returned an incomplete projection." }, { status: 502, headers: NO_STORE });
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
    // Previously hardcoded to 'growth'. Entitlement is owned by the Tenancy
    // service and is not something this handler may assert, so it is reported
    // as unknown until that resolution exists upstream.
    entitlement: "unknown",
    navigation,
    capabilities,
    connectors: [],
    freshUntil: new Date(Date.now() + 60 * 1000).toISOString(),
    sequence: 0,
    traceId: envelope.traceId ?? createTraceId(),
  } as WorkspaceDiscoveryProjection;

  return NextResponse.json(projection, { headers: NO_STORE });
}
