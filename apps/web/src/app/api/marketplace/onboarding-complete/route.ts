import { NextRequest, NextResponse } from "next/server";
import { spineStore } from "@/lib/spine/spine-store.server";
import { requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";

/**
 * POST /api/marketplace/onboarding-complete
 * Marks marketplace app install complete for the session tenant only.
 */
export async function POST(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await request.json()) as { appId?: string };
    if (!body.appId) {
      return NextResponse.json({ error: "appId is required" }, { status: 400 });
    }
    const result = await spineStore.completeAppOnboarding(auth.tenantId, {
      marketplace_app_id: body.appId,
      connector_id: "",
      connection_config: {},
      connection_display_name: body.appId,
    });
    return NextResponse.json({ ...result, tenantId: auth.tenantId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
