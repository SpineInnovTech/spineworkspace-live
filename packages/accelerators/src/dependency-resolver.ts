import { CONNECTOR_CATALOG } from "@integratewise/connectors/catalog";
import type { AcceleratorManifest } from "./types";

export type AcceleratorDependencyKind =
  | "connector"
  | "connector_alias"
  | "platform_capability"
  | "wildcard"
  | "catalog_gap"
  | "unresolved";

export interface AcceleratorDependencyResolution {
  token: string;
  kind: AcceleratorDependencyKind;
  canonicalConnectorId?: string;
  note?: string;
}

/** Compatibility aliases used by older accelerator manifests. */
export const ACCELERATOR_CONNECTOR_ALIASES: Readonly<Record<string, string>> = {
  drive: "google-drive",
  gcal: "google-calendar",
  sheets: "google-sheets",
};

/** Platform capabilities are valid dependencies but are not managed connectors. */
export const ACCELERATOR_PLATFORM_CAPABILITIES = new Set([
  "ai-gateway",
  "email",
  "knowledge-base",
  "telemetry",
]);

/**
 * Explicit backlog: requested by an accelerator, but no canonical catalog
 * connector exists yet. Keeping these visible prevents silent availability
 * claims while allowing the manifest catalog to describe intended support.
 */
export const ACCELERATOR_CONNECTOR_CATALOG_GAPS = new Set([
  "chorus",
  "churnzero",
  "clari",
  "docusign",
  "freshworks",
  "gainsight",
  "gong",
  "zapier",
]);

const CATALOG_IDS = new Set(CONNECTOR_CATALOG.map((connector) => connector.id));

export function resolveAcceleratorDependency(token: string): AcceleratorDependencyResolution {
  if (token === "all" || token === "*") return { token, kind: "wildcard" };
  if (CATALOG_IDS.has(token)) {
    return { token, kind: "connector", canonicalConnectorId: token };
  }

  const canonicalConnectorId = ACCELERATOR_CONNECTOR_ALIASES[token];
  if (canonicalConnectorId && CATALOG_IDS.has(canonicalConnectorId)) {
    return {
      token,
      kind: "connector_alias",
      canonicalConnectorId,
      note: `Use canonical connector id ${canonicalConnectorId}`,
    };
  }
  if (canonicalConnectorId) {
    return {
      token,
      kind: "unresolved",
      canonicalConnectorId,
      note: `Alias target ${canonicalConnectorId} is missing from the connector catalog`,
    };
  }

  if (ACCELERATOR_PLATFORM_CAPABILITIES.has(token)) {
    return { token, kind: "platform_capability" };
  }
  if (ACCELERATOR_CONNECTOR_CATALOG_GAPS.has(token)) {
    return {
      token,
      kind: "catalog_gap",
      note: "Declared accelerator dependency has no canonical connector catalog entry",
    };
  }
  return { token, kind: "unresolved" };
}

export function resolveManifestDependencies(
  manifest: Pick<AcceleratorManifest, "id" | "tools_supported">
): AcceleratorDependencyResolution[] {
  return manifest.tools_supported.map(resolveAcceleratorDependency);
}

export function assertNoUnresolvedAcceleratorDependencies(
  manifests: Array<Pick<AcceleratorManifest, "id" | "tools_supported">>
): void {
  const unresolved = manifests.flatMap((manifest) =>
    resolveManifestDependencies(manifest)
      .filter((dependency) => dependency.kind === "unresolved")
      .map((dependency) => `${manifest.id}:${dependency.token}`)
  );

  if (unresolved.length) {
    throw new Error(`Unresolved accelerator dependencies: ${unresolved.join(", ")}`);
  }
}
