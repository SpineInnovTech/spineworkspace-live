import type { ProjectionId } from "./types";

/**
 * Dual-Domain Strategy:
 * 1. spineworkspace.com — The Company, Platform Vision & Enterprise Trust
 * 2. spineworkspace.com — The Product, User Runtime & Workbenches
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

export function isCorporateHost(hostname: string): boolean {
  const clean = hostname.split(":")[0].toLowerCase();
  return clean === "spineworkspace.com" || clean.endsWith(".spineworkspace.com");
}

export function isProductHost(hostname: string): boolean {
  const clean = hostname.split(":")[0].toLowerCase();
  return clean === "spineworkspace.com" || clean.endsWith(".spineworkspace.com");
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
