/**
 * Bridge from CONNECTOR_CATALOG to Domain Master ProviderDefinition.
 * Single source of truth: every domain-master provider is derived from the
 * canonical connector catalog. Domain-master identifiers may remain stable
 * even when the product-facing catalog uses a newer taxonomy term.
 */

import type { DomainId } from "./types";
import type { ProviderDefinition } from "./types";
import { CONNECTOR_CATALOG } from "../catalog";

const DOMAIN_CATALOG_ALIASES: Partial<Record<DomainId, string>> = {
  // The product taxonomy calls this domain "cognition". Keep "ai" as the
  // runtime-facing domain-master ID for backward compatibility.
  ai: "cognition",
};

export function getCatalogDomainForMaster(domain: DomainId): string {
  return DOMAIN_CATALOG_ALIASES[domain] ?? domain;
}

export function getProvidersForDomain(domain: DomainId): ProviderDefinition[] {
  const catalogDomain = getCatalogDomainForMaster(domain);

  return CONNECTOR_CATALOG.filter((c) => c.domain === catalogDomain).map((c) => ({
    id: c.id,
    name: c.name,
    category: c.category,
    connectorClass: c.class as new (
      config: any
    ) => import("@integratewise/connector-contracts").BaseConnector,
    authType: c.authType === "oauth" ? "oauth2" : "api_key",
    requiredFields: c.requiredFields,
    description: `${c.name} — connector`,
  }));
}
