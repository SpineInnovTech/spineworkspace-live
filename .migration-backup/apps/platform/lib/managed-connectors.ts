import { MANAGED_CONNECTOR_PROVISION } from "@spineworkspace/connectors/managed-provision";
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

/** Platform catalog of connectors provisioned through the managed-provider plane. */
export const managedConnectorCatalog: ExtendedConnector[] = MANAGED_CONNECTOR_PROVISION.map(
  (entry) => ({
    id: entry.id,
    name: entry.name,
    description: entry.description,
    category: entry.category,
    color: CATEGORY_COLOR[entry.category],
    authType: "oauth2",
    managed: true,
  })
);

const CATEGORY_ORDER: Array<Exclude<ExtendedCategory, "All">> = [
  "AI",
  "Analytics",
  "Commerce",
  "Communication",
  "Content",
  "Data",
  "Developer",
  "Productivity",
  "Other",
];

export const managedConnectorCategories = CATEGORY_ORDER.filter((category) =>
  managedConnectorCatalog.some((entry) => entry.category === category)
);
