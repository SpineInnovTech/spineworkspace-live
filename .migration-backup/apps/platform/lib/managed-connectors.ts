import {
  managedConnectMethod,
  managedConnectorComposioSlug,
} from "@spineworkspace/connectors/managed-connect";
import {
  MANAGED_CONNECTOR_DOMAINS,
  MANAGED_CONNECTOR_PROVISION,
} from "@spineworkspace/connectors/managed-provision";
import type { ExtendedCategory, ExtendedConnector } from "./data";

const CATEGORY_COLOR: Record<Exclude<ExtendedCategory, "All">, string> = {
  AI: "#111827",
  Analytics: "#0F766E",
  Commerce: "#B45309",
  Communication: "#4A154B",
  Content: "#6D28D9",
  Data: "#0369A1",
  Developer: "#24292F",
  Productivity: "#191919",
  Other: "#334155",
};

/** Integration Manager link that opens a Composio app's real Connect flow. */
export function managedConnectHref(slug: string): string {
  return `/integrate?view=apps&app=${encodeURIComponent(slug)}`;
}

/**
 * Platform catalog of connectors provisioned through the managed-provider plane.
 * Each entry states how a person connects it. Connect opens the Integration
 * Manager, which reads the real connection state from the Gateway; this catalog
 * never marks a connector as connected.
 */
export const managedConnectorCatalog: ExtendedConnector[] = MANAGED_CONNECTOR_PROVISION.map(
  (entry) => {
    const connectMethod = managedConnectMethod(entry.id);
    const slug = managedConnectorComposioSlug(entry.id);
    return {
      id: entry.id,
      name: entry.name,
      description: entry.description,
      category: entry.category,
      domain: entry.domain,
      color: CATEGORY_COLOR[entry.category],
      authType: connectMethod === "user-credential" ? "api_key" : "oauth2",
      managed: true,
      connectMethod,
      connectHref: slug ? managedConnectHref(slug) : null,
    };
  }
);

/** Business domains that contain at least one managed connector, in display order. */
export const managedConnectorDomains = MANAGED_CONNECTOR_DOMAINS.filter((domain) =>
  managedConnectorCatalog.some((entry) => entry.domain === domain.id)
);
