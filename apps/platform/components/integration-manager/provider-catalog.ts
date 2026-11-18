import type { BoardRow } from "@/lib/board-client";

export interface CatalogProvider {
  id: string;
  name: string;
  category: string;
  method: string;
  status: string;
  entities: string;
  description: string;
  departments: string;
  authorizationReady: boolean;
  connectionScope: "personal" | "workspace" | "unverified";
}

/** A catalog listing is discovery, never evidence that OAuth is configured. */
export function catalogProviders(rows: readonly BoardRow[]): CatalogProvider[] {
  const seen = new Set<string>();
  return rows.flatMap((row) => {
    if (!/^[a-z0-9_-]{1,64}$/i.test(row.id) || seen.has(row.id)) return [];
    seen.add(row.id);
    return [
      {
        id: row.id,
        name: row.cells.connector || row.id,
        category: row.cells.category || "Other",
        method: row.cells.method || "unverified",
        status: row.cells.status || "unverified",
        entities: row.cells.entities || "",
        description: row.cells.description || "",
        departments: row.cells.departments || "",
        authorizationReady: row.cells.authorizationReady === "true",
        connectionScope:
          row.cells.connectionScope === "personal"
            ? ("personal" as const)
            : row.cells.connectionScope === "workspace"
              ? ("workspace" as const)
              : ("unverified" as const),
      },
    ];
  });
}

export function filterProviders(
  providers: readonly CatalogProvider[],
  query: string,
  category: string
): CatalogProvider[] {
  const needle = query.trim().toLocaleLowerCase();
  return providers.filter(
    (provider) =>
      (category === "all" || provider.category === category) &&
      `${provider.name} ${provider.category} ${provider.entities} ${provider.departments}`
        .toLocaleLowerCase()
        .includes(needle)
  );
}

export function isHubSpot(providerId: string): boolean {
  return /^hubspot(?:-marketing)?$/i.test(providerId);
}

export function isPublishedSpineNetwork(provider: { id: string }): boolean {
  return provider.id === "iw-spine-network";
}

export function isBusinessProvider(provider: CatalogProvider): boolean {
  if (isPublishedSpineNetwork(provider)) return true;
  return (
    !["llm", "ai", "ai_model"].includes(provider.category.toLowerCase()) &&
    !["ai_provider", "mcp"].includes(provider.method)
  );
}

/** Readiness comes from the connection owner, not alphabetical placement or catalog status. */
export function groupProviders(providers: readonly CatalogProvider[]) {
  const ready: CatalogProvider[] = [];
  const accountReview: CatalogProvider[] = [];
  const published: CatalogProvider[] = [];
  const setup: CatalogProvider[] = [];
  for (const provider of providers) {
    if (!isBusinessProvider(provider)) continue;
    if (isPublishedSpineNetwork(provider)) published.push(provider);
    else if (personalProviderRequest(provider, true)) ready.push(provider);
    else if (isHubSpot(provider.id) && provider.status !== "disabled") accountReview.push(provider);
    else setup.push(provider);
  }
  return { ready, accountReview, published, setup };
}

/** The legacy workspace-shared session must never masquerade as a personal grant. */
export function personalProviderRequest(
  provider: CatalogProvider | undefined,
  canConnect: boolean
): { connectorId: string } | null {
  if (
    !canConnect ||
    !provider ||
    isHubSpot(provider.id) ||
    provider.method !== "nango" ||
    provider.status === "disabled" ||
    !provider.authorizationReady ||
    provider.connectionScope !== "personal"
  )
    return null;
  return { connectorId: provider.id };
}

/**
 * Connection facts shown on a provider detail. Values come only from the
 * catalog row. A direct Nango method is not described as a host connection.
 */
export function connectionFacts(
  provider: CatalogProvider
): { label: string; value: string }[] {
  const direct = provider.method === "nango";
  const host = provider.method === "host" || provider.method === "host_connected";
  return [
    {
      label: "Connection source",
      value: direct ? "SpineWorkspace Direct" : host ? "Host connected" : "Catalog only",
    },
    {
      label: "Credential owner",
      value: direct
        ? "Connection service. This screen does not store the provider credential."
        : host
          ? "Host"
          : "Not established",
    },
    { label: "Status", value: providerAvailability(provider) },
    {
      label: "Workspace scope",
      value:
        provider.connectionScope === "personal"
          ? "Personal account"
          : provider.connectionScope === "workspace"
            ? "Workspace"
            : "Unverified",
    },
  ];
}

export function providerAvailability(provider: CatalogProvider): string {
  if (provider.status === "disabled") return "Disabled";
  if (isPublishedSpineNetwork(provider)) return "Available";
  if (isHubSpot(provider.id)) return "Check your account";
  if (personalProviderRequest(provider, true)) return "Ready to connect";
  return provider.connectionScope === "workspace" ? "Workspace setup only" : "Setup required";
}

export function providerSetupMessage(provider: CatalogProvider): string {
  if (provider.status === "disabled") return "This tool is disabled for this environment.";
  if (isPublishedSpineNetwork(provider))
    return "Spine Network MCP is published. A catalog listing does not install the server or authorize a tool call.";
  if (provider.connectionScope === "workspace")
    return "This tool supports a workspace connection. Personal sign-in is not available here.";
  if (provider.method !== "nango")
    return `${provider.name} is listed in the catalog, but personal sign-in is not supported by this connection method yet.`;
  return `${provider.name} is listed in the catalog, but its sign-in setup has not been confirmed by the connection service. Complete provider setup before connecting your account.`;
}
