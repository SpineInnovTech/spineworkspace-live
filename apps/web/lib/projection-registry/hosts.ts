import type { ProjectionId } from "./types";

/**
 * Dual-Domain Strategy:
 * 1. integratewise.ai — The Company, Platform Vision & Enterprise Trust
 * 2. spineworkspace.com — The Product, User Runtime & Workbenches
 */

export const INTEGRATEWISE_CORPORATE_HOSTS = new Set([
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
  "activation",
  "console",
  "admin",
  "connector",
  "mcp",
  "marketplace",
  "docs",
  "brandstore",
  "orgmemory",
  "changelog",
  "blog",
  "localhost",
  "staging",
  "dev",
]);

export const ALL_RESERVED_HOSTS = new Set([
  ...INTEGRATEWISE_CORPORATE_HOSTS,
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
  return clean === "integratewise.ai" || clean.endsWith(".integratewise.ai");
}

export function isProductHost(hostname: string): boolean {
  const clean = hostname.split(":")[0].toLowerCase();
  return clean === "spineworkspace.com" || clean.endsWith(".spineworkspace.com");
}

/**
 * Normalized Role Workbench (Projection) mappings.
 * Normalizes legacy shorthand (cs -> account-success, ops/businessops -> operations, service -> support)
 * to canonical projection IDs.
 */
export const HOST_TO_PROJECTION: Record<string, ProjectionId> = {
  // Canonical Role Workbenches
  founderops: "founderops",
  sales: "sales",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  marketing: "marketing",
  finance: "finance",
  revops: "revops",
  operations: "operations",
  productengineering: "productengineering",
  support: "support",
  content: "content",
  humanresources: "humanresources",
  legal: "legal",
  personal: "personal",

  // Normalization aliases
  founder: "founderops",
  cs: "account-success",
  businessops: "operations",
  ops: "operations",
  service: "support",
  product: "productengineering",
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
