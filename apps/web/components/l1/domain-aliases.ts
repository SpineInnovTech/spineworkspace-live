/**
 * Domain Alias Mapping — canonical domain ID resolution.
 *
 * Maps desired product domain names to the actual L1 domain IDs that exist
 * in the domain view registry. This avoids creating duplicate domains while
 * allowing the product to use its preferred naming.
 *
 * Decision basis:
 * - bizops → businessops: same domain, product name is "Business Operations"
 * - salesops → sales: same domain, product name is "Sales"
 * - product-engineering → productengineering: same domain, product name
 * - support = service: support IS the service domain (tickets, SLA, CSAT)
 * - founderops = bizops: founder views (CEO/COO/CIO) are bizops projections
 * - legal = procurement: legal views are contract-heavy procurement workflows
 * - HR = bizops: people operations compose from business operations
 * - technical-account-success = account-success: sub-domain of CS
 * - content = marketing: content is a marketing sub-domain
 * - ops = it-admin: operational infrastructure is IT admin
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
