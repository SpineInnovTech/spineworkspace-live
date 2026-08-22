import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/session";

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;

/**
 * GET /api/v1/governance/proposals
 *
 * Proxies to Gateway's governance proposals endpoint.
 * Returns pending and recent governance proposals for the tenant.
 */
export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Unauthorized", schemaVersion: "1.0" },
      { status: 401, headers: NO_STORE }
    );
  }

  // Get Gateway URL from environment
  const gatewayUrl =
    process.env.IW_GATEWAY_URL ??
    process.env.NEXT_PUBLIC_IW_API_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!gatewayUrl) {
    return NextResponse.json(
      {
        error: "gateway_not_configured",
        detail:
          "IW_GATEWAY_URL is not set. Governance proposals require Gateway configuration.",
        schemaVersion: "1.0",
      },
      { status: 503, headers: NO_STORE }
    );
  }

  try {
    const upstream = await fetch(`${gatewayUrl}/api/v1/governance/proposals`, {
      headers: {
        "x-tenant-id": actor.tenantId,
        "x-user-id": actor.userId,
        "x-actor-access":
          actor.profile === "admin"
            ? "admin"
            : actor.profile === "guest"
              ? "read"
              : "operate",
      },
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: "governance_proposals_unavailable",
          status: upstream.status,
          schemaVersion: "1.0",
        },
        { status: upstream.status === 401 ? 401 : 502, headers: NO_STORE }
      );
    }

    const data = await upstream.json();
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (err) {
    console.error("[governance/proposals] Error fetching from Gateway:", err);
    return NextResponse.json(
      { error: "governance_proposals_unreachable", schemaVersion: "1.0" },
      { status: 502, headers: NO_STORE }
    );
  }
}
