import "server-only";

import { getSerializableCatalog } from "@integratewise/connectors/catalog";
import type { ConnectorRegistryEntry, MarketplaceApp } from "@/lib/spine/spine-store.server";
import { buildMarketplaceCatalog } from "./catalog";
import type { MarketplaceConnector, SpineConnectorCatalogEntry } from "./catalog-types";

export const MARKETPLACE_APP_FALLBACKS: MarketplaceApp[] = [
  {
    id: "iw-spine-network",
    name: "IntegrateWise Spine Network",
    category: "continuity",
    description:
      "Activate the governed continuity network and begin workspace onboarding from one install.",
    logo_url: "https://integratewise.ai/logos/spine-network.svg",
    version: "1.0.0",
    icon: "spine",
    tools: [],
    manifest: {
      publisher: "IntegrateWise",
      categories: ["continuity", "activation"],
      governance: { requiresApproval: false, auditActions: true },
    },
    onboarding_trigger: true,
    published: true,
    status: "available",
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
];

function toSpineConnectorCatalogEntry(
  connector: ConnectorRegistryEntry
): SpineConnectorCatalogEntry {
  return {
    id: connector.id,
    name: connector.display_name || connector.name,
    category: connector.category === "ai_model" ? "cognitive" : "operational",
    auth_type: connector.auth_type === "oauth2" ? "oauth" : "api_key",
    description: connector.description || `Connect ${connector.display_name || connector.name}`,
    icon: connector.logo_url || "",
    mcp_tools: connector.capabilities || [],
  };
}

export function getMarketplaceCatalog(
  spineConnectors: ConnectorRegistryEntry[] = []
): MarketplaceConnector[] {
  return buildMarketplaceCatalog(
    getSerializableCatalog(),
    spineConnectors.map(toSpineConnectorCatalogEntry)
  );
}

export function mergeMarketplaceApps(apps: MarketplaceApp[]): MarketplaceApp[] {
  const byId = new Map(MARKETPLACE_APP_FALLBACKS.map((app) => [app.id, app]));
  for (const app of apps) byId.set(app.id, app);
  return [...byId.values()].filter((app) => app.published !== false);
}
