import { NextResponse } from "next/server";
import { spineStore } from "@/lib/spine/spine-store.server";

const DEFAULT_TENANT = "iw-customer-zero";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tenantSlug: string = body.tenantSlug || DEFAULT_TENANT;

    if (body.appId) {
      const result = await spineStore.activateApp({
        tenantSlug,
        appId: body.appId,
        actorId: body.actorId,
      });
      return NextResponse.json({
        ...result,
        next: result.onboardingTriggered
          ? "/onboarding?source=marketplace&app=" + result.appId
          : null,
      });
    }

    if (body.connectorId) {
      const connection = await spineStore.activateConnector({
        tenantSlug,
        connectorId: body.connectorId,
        actorId: body.actorId,
      });
      return NextResponse.json({ connection });
    }

    return NextResponse.json({ error: "appId or connectorId required" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Activation failed" },
      { status: 500 }
    );
  }
}
