/**
 * Domain Alias Mapping — canonical domain ID resolution.
 *
 * Maps desired product domain names to the actual L1 domain IDs that exist
 * in the domain view registry. This avoids creating duplicate domains while
 * allowing the product to use its preferred naming.
 *
 * Decision basis (updated 2026-09-26 — dedicated subdomain identities):
 * - bizops → businessops: same domain, product name is "Business Operations"
 * - salesops → sales: same domain, product name is "Sales"
 * - product-engineering → productengineering: same domain, product name
 * - support, content, humanresources, legal, ops, founderops,
 *   technical-account-success: DEDICATED identities since 2026-09-26. Each
 *   owns its L1 workbench, registry entry, route-manifest entry, projection
 *   ID, and subdomain. They compose canonical Spine data through their own
 *   lenses — no duplicate truth, no shared registry entry. The composed-
 *   alias readings below are retired; this file is unreferenced doctrine
 *   (zero importers — live resolution lives in apps/web/lib/domain-aliases.ts
 *   and apps/web/lib/projection-registry/hosts.ts).
 *
 * Retired readings (do not reintroduce without a founder decision):
 * - support = service / founderops = bizops / legal = procurement /
 *   HR = bizops / technical-account-success = account-success /
 *   content = marketing / ops = it-admin
 */

export const DOMAIN_ALIASES: Readonly<Record<string, string>> = {
  // Direct aliases (product name → registry ID)
  businessops: "bizops",
  sales: "salesops",
  productengineering: "product-engineering",

  // Composed aliases (same Work projection, different product label)
  support: "service",
  founderops: "bizops",
  legal: "procurement",
  hr: "bizops",
  "technical-account-success": "account-success",
  content: "marketing",
  ops: "it-admin",
};

/**
 * Resolve a domain ID to its canonical registry ID.
 * Returns the input unchanged if it's already a canonical ID.
 */
export function resolveDomainId(domainId: string): string {
  return DOMAIN_ALIASES[domainId] ?? domainId;
}

/**
 * All canonical domain IDs (the ones that actually exist in the registry).
 */
export const CANONICAL_DOMAIN_IDS = [
  "account-success",
  "bizops",
  "finance",
  "it-admin",
  "leads",
  "marketing",
  "personal",
  "procurement",
  "product-engineering",
  "revops",
  "salesops",
  "service",
  "student-teacher",
] as const;

/**
 * All known domain IDs (canonical + aliases).
 */
export const ALL_DOMAIN_IDS = [
  ...CANONICAL_DOMAIN_IDS,
  ...Object.keys(DOMAIN_ALIASES),
] as const;
