import { NextResponse } from "next/server";
import { spineStore } from "@/lib/spine/spine-store.server";

export async function GET() {
  try {
    const [apps, connectors] = await Promise.all([
      spineStore.listMarketplaceApps(),
      spineStore.listConnectorRegistry(),
    ]);
    return NextResponse.json({ apps, connectors });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Marketplace unavailable" },
      { status: 500 }
    );
  }
}
