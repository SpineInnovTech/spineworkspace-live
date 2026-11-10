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

export function providerAvailability(provider: CatalogProvider): string {
  if (provider.status === "disabled") return "Disabled";
  if (isHubSpot(provider.id)) return "Check your account";
  if (personalProviderRequest(provider, true)) return "Personal sign-in available";
  return provider.connectionScope === "workspace" ? "Workspace setup only" : "Setup required";
}
