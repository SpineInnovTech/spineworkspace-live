import type { Metadata } from "next";
import { spineStore } from "@/lib/spine/spine-store.server";
import { SpineMarketplace } from "./_components/spine-marketplace";

export const metadata: Metadata = {
  title: "Connector Marketplace | IntegrateWise",
  description:
    "Activate the IW Spine Network — 23 tools, one click to total continuity. Governed connectors with credentials owned by the provider, never stored in IntegrateWise.",
};

export const dynamic = "force-dynamic";

export default async function SpineMarketplacePage() {
  let apps: Awaited<ReturnType<typeof spineStore.listMarketplaceApps>> = [];
  let connectors: Awaited<ReturnType<typeof spineStore.listConnectorRegistry>> = [];
  let connections: Awaited<ReturnType<typeof spineStore.listConnections>> = [];
  let installs: Awaited<ReturnType<typeof spineStore.listAppInstalls>> = [];
  let loadError: string | null = null;

  try {
    [apps, connectors, connections, installs] = await Promise.all([
      spineStore.listMarketplaceApps(),
      spineStore.listConnectorRegistry(),
      spineStore.listConnections("iw-customer-zero"),
      spineStore.listAppInstalls("iw-customer-zero"),
    ]);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Marketplace unavailable";
  }

  return (
    <SpineMarketplace
      apps={apps}
      connectors={connectors}
      connections={connections}
      installs={installs}
      loadError={loadError}
    />
  );
}
