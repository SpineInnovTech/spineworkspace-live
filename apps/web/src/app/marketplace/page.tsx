import type { Metadata } from "next";
import {
  getMarketplaceCatalog,
  mergeMarketplaceApps,
} from "@/lib/marketplace/catalog.server";
import { spineStore } from "@/lib/spine/spine-store.server";
import { SpineMarketplace } from "./spine/_components/spine-marketplace";

export const metadata: Metadata = {
  title: "Connector Marketplace | IntegrateWise",
  description:
    "Discover and activate governed connectors for the IntegrateWise continuity platform. Browse operational systems, knowledge tools, data sources, and cognitive providers.",
};

export const dynamic = "force-dynamic";

export default async function ConnectorMarketplacePage() {
  let apps: Awaited<ReturnType<typeof spineStore.listMarketplaceApps>> = [];
  let spineConnectors: Awaited<ReturnType<typeof spineStore.listConnectorRegistry>> = [];
  let connections: Awaited<ReturnType<typeof spineStore.listConnections>> = [];
  let installs: Awaited<ReturnType<typeof spineStore.listAppInstalls>> = [];
  let loadError: string | null = null;

  try {
    [apps, spineConnectors, connections, installs] = await Promise.all([
      spineStore.listMarketplaceApps(),
      spineStore.listConnectorRegistry(),
      spineStore.listConnections("iw-customer-zero"),
      spineStore.listAppInstalls("iw-customer-zero"),
    ]);
  } catch (error) {
    loadError =
      error instanceof Error
        ? `Live connection state is unavailable: ${error.message}`
        : "Live connection state is unavailable.";
  }

  return (
    <SpineMarketplace
      apps={mergeMarketplaceApps(apps)}
      connectors={getMarketplaceCatalog(spineConnectors)}
      connections={connections}
      installs={installs}
      loadError={loadError}
    />
  );
}
