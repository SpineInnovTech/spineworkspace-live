import "server-only";

import { getSerializableCatalog } from "@integratewise/connectors/catalog";
import type {
  ConnectorRegistryEntry,
  MarketplaceApp,
} from "@/lib/spine/spine-store.server";
import { buildMarketplaceCatalog } from "./catalog";
import type { MarketplaceConnector } from "./catalog-types";

export const MARKETPLACE_APP_FALLBACKS: MarketplaceApp[] = [
  {
    id: "iw-spine-network",
    name: "IW Spine Network",
    kind: "plugin",
    version: "1.0.0",
    description:
      "Activate the governed continuity network and begin workspace onboarding from one install.",
    icon: "spine",
    tools: [],
    manifest: {
      publisher: "IntegrateWise",
      categories: ["continuity", "activation"],
      governance: { requiresApproval: false, auditActions: true },
    },
    onboarding_trigger: true,
    published: true,
  },
  {
    id: "iw-continuity-bridge",
    name: "IW Continuity Bridge",
    kind: "plugin",
    version: "1.0.0",
    description:
      "Bridge tools and AI surfaces into the Spine through governed MCP capabilities and persistent operational memory.",
    icon: "bridge",
    tools: [],
    manifest: {
      publisher: "IntegrateWise",
      categories: ["continuity", "mcp", "agents"],
      governance: { requiresApproval: true, auditActions: true },
    },
    onboarding_trigger: true,
    published: true,
  },
];

export function getMarketplaceCatalog(
  spineConnectors: ConnectorRegistryEntry[] = [],
): MarketplaceConnector[] {
  return buildMarketplaceCatalog(getSerializableCatalog(), spineConnectors);
}

export function mergeMarketplaceApps(apps: MarketplaceApp[]): MarketplaceApp[] {
  const byId = new Map(MARKETPLACE_APP_FALLBACKS.map((app) => [app.id, app]));
  for (const app of apps) byId.set(app.id, app);
  return [...byId.values()].filter((app) => app.published);
}
