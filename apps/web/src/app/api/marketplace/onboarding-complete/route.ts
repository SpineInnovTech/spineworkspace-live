import { NextResponse } from "next/server";
import { spineStore } from "@/lib/spine/spine-store.server";

/**
 * POST /api/marketplace/onboarding-complete
 *
 * Called when a marketplace-triggered onboarding flow finishes.
 * Marks the app install active + onboarding_completed and records
 * provenance in spine_events.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      appId?: string;
      tenantSlug?: string;
      actorId?: string;
    };
    if (!body.appId) {
      return NextResponse.json({ error: "appId is required" }, { status: 400 });
    }
    const result = await spineStore.completeAppOnboarding(
      body.tenantSlug ?? "iw-customer-zero",
      {
        marketplace_app_id: body.appId,
        connector_id: "", // will be resolved from app
        connection_config: {},
        connection_display_name: body.appId,
      }
    );
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
