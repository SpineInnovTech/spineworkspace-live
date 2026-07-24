import type {
  CodeConnectorCatalogEntry,
  MarketplaceConnector,
  MarketplaceConnectorFilters,
  MarketplaceConnectorKind,
  SpineConnectorCatalogEntry,
} from "./catalog-types";

const CATEGORY_LABELS: Record<string, string> = {
  accounting: "Finance & Accounting",
  ai_model: "AI Providers",
  analytics: "Analytics",
  billing: "Billing",
  communication: "Communication",
  crm: "CRM",
  database: "Databases",
  ecommerce: "Commerce",
  marketing: "Marketing",
  payments: "Payments",
  productivity: "Knowledge & Productivity",
  project_management: "Engineering & Delivery",
  support: "Customer Support",
};

export function normalizeConnectorId(id: string): string {
  return id.replace(/^integratewise\./, "").trim().toLowerCase();
}

function connectorKind(entry: CodeConnectorCatalogEntry): MarketplaceConnectorKind {
  return entry.domain === "cognition" || entry.category === "ai_model"
    ? "cognitive"
    : "operational";
}

function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category.replaceAll("_", " ");
}

function fallbackDescription(entry: CodeConnectorCatalogEntry): string {
  const departmentText = entry.departments?.slice(0, 3).join(", ");
  const audience = departmentText ? ` for ${departmentText}` : "";
  return `Bring ${entry.name} context and actions into governed operational continuity${audience}.`;
}

export function buildMarketplaceCatalog(
  codeConnectors: CodeConnectorCatalogEntry[],
  spineConnectors: SpineConnectorCatalogEntry[],
): MarketplaceConnector[] {
  const spineBySlug = new Map(
    spineConnectors.map((connector) => [normalizeConnectorId(connector.id), connector]),
  );
  const catalogBySlug = new Map<string, MarketplaceConnector>();

  for (const entry of codeConnectors) {
    const slug = normalizeConnectorId(entry.id);
    const published = spineBySlug.get(slug);

    catalogBySlug.set(slug, {
      id: published?.id ?? `integratewise.${slug}`,
      slug,
      name: published?.name ?? entry.name,
      description: published?.description || fallbackDescription(entry),
      kind: published?.category ?? connectorKind(entry),
      category: categoryLabel(entry.category),
      domain: entry.domain,
      authType: published?.auth_type ?? entry.authType,
      status: published ? "available" : "preview",
      source: published ? "code+spine" : "code",
      icon: published?.icon,
      departments: entry.departments ?? [],
      industries: entry.industries ?? [],
      mcpTools: published?.mcp_tools?.length ? published.mcp_tools : (entry.mcpTools ?? []),
      supportedEntities: entry.supportedEntities ?? [],
      webhookSupport: entry.webhookSupport,
    });
  }

  for (const entry of spineConnectors) {
    const slug = normalizeConnectorId(entry.id);
    if (catalogBySlug.has(slug)) continue;

    catalogBySlug.set(slug, {
      id: entry.id,
      slug,
      name: entry.name,
      description: entry.description,
      kind: entry.category,
      category: entry.category === "cognitive" ? "AI Providers" : "Operational Systems",
      domain: entry.category === "cognitive" ? "cognition" : "operations",
      authType: entry.auth_type,
      status: "available",
      source: "spine",
      icon: entry.icon,
      departments: [],
      industries: [],
      mcpTools: entry.mcp_tools ?? [],
      supportedEntities: [],
    });
  }

  return [...catalogBySlug.values()].sort((left, right) => {
    if (left.status !== right.status) return left.status === "available" ? -1 : 1;
    if (left.kind !== right.kind) return left.kind === "operational" ? -1 : 1;
    return left.name.localeCompare(right.name);
  });
}

export function filterMarketplaceConnectors(
  connectors: MarketplaceConnector[],
  filters: MarketplaceConnectorFilters,
): MarketplaceConnector[] {
  const query = filters.query?.trim().toLowerCase() ?? "";

  return connectors.filter((connector) => {
    if (filters.kind && filters.kind !== "all" && connector.kind !== filters.kind) return false;
    if (filters.status && filters.status !== "all" && connector.status !== filters.status) return false;
    if (
      filters.category &&
      filters.category !== "all" &&
      connector.category !== filters.category
    ) {
      return false;
    }

    if (!query) return true;

    const haystack = [
      connector.name,
      connector.description,
      connector.category,
      connector.domain,
      connector.authType,
      ...connector.departments,
      ...connector.industries,
      ...connector.mcpTools,
      ...connector.supportedEntities,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
}
