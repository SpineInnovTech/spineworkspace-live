import { NextResponse } from "next/server";
import { getMarketplaceCatalog } from "@/lib/marketplace/catalog.server";
import { spineStore } from "@/lib/spine/spine-store.server";

export const dynamic = "force-dynamic";

export async function GET() {
  let spineConnectors: Awaited<ReturnType<typeof spineStore.listConnectorRegistry>> = [];
  let liveState = true;

  try {
    spineConnectors = await spineStore.listConnectorRegistry();
  } catch {
    liveState = false;
  }

  const connectors = getMarketplaceCatalog(spineConnectors);
  const available = connectors.filter((connector) => connector.status === "available").length;

  return NextResponse.json(
    {
      schemaVersion: "1.0",
      generatedAt: new Date().toISOString(),
      source: "spineworkspace-live",
      liveState,
      counts: {
        total: connectors.length,
        available,
        preview: connectors.length - available,
      },
      connectors,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    }
  );
}
