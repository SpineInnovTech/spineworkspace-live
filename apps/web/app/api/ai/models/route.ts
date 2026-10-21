import { NextRequest, NextResponse } from "next/server";
import { discoverAvailableModelRoutes } from "@/lib/ai-model-discovery";
import { bearerFromRequestHeaders } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Dynamic Model Route Discovery Endpoint
 *
 * Adheres strictly to Spine Runtime Invariants:
 * - Rule 5: Host Connected Environment Is First-Class.
 * - Rule 6: Host-First Resolution Precedence (Host -> Provider -> Platform Bootstrap -> activation_required).
 * - Rule 8: Capability Registry Reflects Connected Reality (No wishlist seeding).
 * - Rule R11: Zero fabrication of vendor models.
 * - Rule R21: Model execution routes through @spineworkspace/model-gateway.
 *
 * Identity & Authority:
 * Bearer is resolved from session headers or cookies on the server; client cannot author tenancy.
 */
export async function GET(request: NextRequest) {
  const bearerToken = bearerFromRequestHeaders(request.headers);

  const discovery = await discoverAvailableModelRoutes({
    bearerToken,
    allowBootstrap: true,
  });

  return NextResponse.json({
    models: discovery.routes,
    count: discovery.routes.length,
    state: discovery.state,
    discoveredVia: discovery.discoveredVia,
    timestamp: new Date().toISOString(),
  });
}
