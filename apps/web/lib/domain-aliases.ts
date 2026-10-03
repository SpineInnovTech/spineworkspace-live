/**
 * Canonical Domain Taxonomy
 *
 * PUBLIC names are customer-facing (subdomains, URLs, marketing).
 * INTERNAL names are registry/runtime IDs (donor heritage).
 *
 * Public → Internal resolution:
 *   /domains/sales → salesops
 *   /domains/productengineering → product-engineering
 *   /domains/businessops → bizops
 *
 * The donor registry name does not determine the customer-facing taxonomy.
 */

export const DOMAIN_ALIASES: Record<string, string> = {
  // Public → Internal mappings for domains where they differ
  sales: "salesops",
  productengineering: "product-engineering",
  businessops: "bizops",
  customersuccess: "account-success",
  education: "student-teacher",
  it: "it-admin",
  itadmin: "it-admin",

  // Identity mappings (public = internal)
  "account-success": "account-success",
  bizops: "bizops",
  finance: "finance",
  "it-admin": "it-admin",
  leads: "leads",
  marketing: "marketing",
  personal: "personal",
  procurement: "procurement",
  "product-engineering": "product-engineering",
  revops: "revops",
  salesops: "salesops",
  service: "service",
  "student-teacher": "student-teacher",
  // Dedicated subdomain identities (each owns its L1 workbench + registry entry)
  support: "support",
  content: "content",
  humanresources: "humanresources",
  legal: "legal",
  ops: "ops",
  founderops: "founderops",
  "technical-account-success": "technical-account-success",
  "book-of-records": "book-of-records",
  // Estate Work hosts nested onto parent L1 (nest-under-parent doctrine)
  operations: "bizops",
  founder: "founderops",
  product: "product-engineering",
  "business-intelligence": "business-intelligence",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
  brandstore: "brandstore",
  cs: "account-success",
  engineering: "product-engineering",
};

/**
 * Resolve a public domain name to the internal canonical domain ID.
 * Returns undefined if the domain is not recognized.
 */
export function resolveDomainId(publicName: string): string | undefined {
  return DOMAIN_ALIASES[publicName];
}

/**
 * Public-facing domain names (used in /domains/ routes and subdomains).
 * These are what customers see and type.
 */
export const PUBLIC_DOMAINS: Record<string, string> = {
  // Reverse map: Internal → preferred Public name
  salesops: "sales",
  "product-engineering": "productengineering",
  bizops: "businessops",
  "account-success": "customersuccess",
  "student-teacher": "education",
  "it-admin": "it",
  finance: "finance",
  leads: "leads",
  marketing: "marketing",
  personal: "personal",
  procurement: "procurement",
  revops: "revops",
  service: "service",
  support: "support",
  content: "content",
  humanresources: "humanresources",
  legal: "legal",
  ops: "ops",
  founderops: "founderops",
  "technical-account-success": "technical-account-success",
  "book-of-records": "book-of-records",
  "business-intelligence": "business-intelligence",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
  brandstore: "brandstore",
};

/**
 * Get the public-facing name for an internal domain ID.
 */
export function getPublicDomainName(internalId: string): string {
  return PUBLIC_DOMAINS[internalId] ?? internalId;
}

/**
 * All valid public domain names (for route validation).
 */
export const ALL_PUBLIC_DOMAINS = new Set(Object.keys(DOMAIN_ALIASES));