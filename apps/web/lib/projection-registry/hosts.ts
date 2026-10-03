import type { ProjectionId } from "./types";

/**
 * Single-domain strategy (post ADR-2026-09-28-01 rename — the former
 * corporate/product domain pair collapsed to one apex):
 * 1. spineworkspace.com apex + corporate labels — The Company, Platform
 *    Vision & Enterprise Trust
 * 2. *.spineworkspace.com (other labels) — The Product, User Runtime &
 *    Workbenches
 *
 * The apex is corporate, never a projection surface:
 * resolveProjectionFromHost(apex) is null and the subdomain resolver maps
 * the apex to kind "canonical". Reserved runtime labels (auth, console,
 * …) are product, not corporate.
 */

export const SPINEWORKSPACE_CORPORATE_HOSTS = new Set([
  "www",
  "security",
  "developers",
  "status",
  "api",
]);

export const SPINEWORKSPACE_RESERVED_HOSTS = new Set([
  "www",
  "app",
  "api",
  "auth",
  "platform",
  "activation",
  "console",
  "admin",
  "connector",
  "mcp",
  "marketplace",
  "docs",
  "orgmemory",
  "changelog",
  "blog",
  "localhost",
  "staging",
  "dev",
]);

export const ALL_RESERVED_HOSTS = new Set([
  ...SPINEWORKSPACE_CORPORATE_HOSTS,
  ...SPINEWORKSPACE_RESERVED_HOSTS,
]);

export function isReservedHost(subdomain: string): boolean {
  return ALL_RESERVED_HOSTS.has(subdomain);
}

function hostParts(hostname: string): string[] {
  return hostname.split(":")[0].split(".");
}

const PRODUCT_APEX = "spineworkspace.com";

export function isCorporateHost(hostname: string): boolean {
  const clean = hostname.split(":")[0].toLowerCase();
  if (clean === PRODUCT_APEX) return true;
  if (!clean.endsWith(`.${PRODUCT_APEX}`)) return false;
  const first = clean.slice(0, -PRODUCT_APEX.length - 1).split(".")[0];
  return SPINEWORKSPACE_CORPORATE_HOSTS.has(first);
}

export function isProductHost(hostname: string): boolean {
  const clean = hostname.split(":")[0].toLowerCase();
  if (clean === PRODUCT_APEX) return false;
  if (!clean.endsWith(`.${PRODUCT_APEX}`)) return false;
  return !isCorporateHost(clean);
}

/**
 * Canonical subdomain → projectionId routing (subdomain = projectionId).
 * Business subdomains are projections over one shared runtime — see
 * docs/canonical/spineworkspace-information-architecture.md.
 * Legacy shorthand (cs, businessops, service, engineering) normalizes to
 * canonical projection IDs.
 */
export const HOST_TO_PROJECTION: Record<string, ProjectionId> = {
  // Canonical business projections — subdomain name is the projectionId
  founder: "founder",
  sales: "sales",
  marketing: "marketing",
  finance: "finance",
  product: "product",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  "business-intelligence": "business-intelligence",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
  revops: "revops",
  support: "support",
  brandstore: "brandstore",
  "book-of-records": "book-of-records",
  ops: "ops",

  // Additional registered projections (routable, not canon-listed)
  founderops: "founderops",
  operations: "operations",
  productengineering: "productengineering",
  content: "content",
  humanresources: "humanresources",
  legal: "legal",
  personal: "personal",

  // Normalization aliases
  cs: "account-success",
  businessops: "operations",
  service: "support",
  engineering: "productengineering",
};

export function resolveProjectionFromHost(hostname: string): ProjectionId | null {
  const parts = hostParts(hostname);
  if (parts.length <= 2) return null;

  const subdomain = parts[0]?.toLowerCase();
  if (!subdomain || subdomain === "localhost") return null;
  if (isReservedHost(subdomain)) return null;

  return (HOST_TO_PROJECTION[subdomain] as ProjectionId) ?? null;
}

/** Returns the subdomain when the host looks like a workspace URL but is not registered. */
export function getUnknownWorkspaceSubdomain(hostname: string): string | null {
  const parts = hostParts(hostname);
  if (parts.length <= 2) return null;

  const subdomain = parts[0]?.toLowerCase();
  if (!subdomain || subdomain === "localhost") return null;
  if (isReservedHost(subdomain)) return null;
  if (HOST_TO_PROJECTION[subdomain]) return null;

  return subdomain;
}
