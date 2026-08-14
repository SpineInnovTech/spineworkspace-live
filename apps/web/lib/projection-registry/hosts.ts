import type { ProjectionId } from "./types";

const RESERVED_HOSTS = new Set([
  "www",
  "app",
  "api",
  "auth",
  "onboarding",
  "activation",
  "connector",
  "platform",
  "mcp",
  "marketplace",
  "admin",
  "docs",
  "portfolio",
  "changelog",
  "blog",
  "localhost",
  "staging",
  "dev",
]);

export function isReservedHost(subdomain: string): boolean {
  return RESERVED_HOSTS.has(subdomain);
}

function hostParts(hostname: string): string[] {
  return hostname.split(":")[0].split(".");
}

export function resolveProjectionFromHost(hostname: string): ProjectionId | null {
  const parts = hostParts(hostname);
  if (parts.length <= 2) return null;

  const subdomain = parts[0];
  if (!subdomain || subdomain === "localhost") return null;
  if (isReservedHost(subdomain)) return null;

  return (HOST_TO_PROJECTION[subdomain] as ProjectionId) ?? null;
}

/** Returns the subdomain when the host looks like a workspace URL but is not registered. */
export function getUnknownWorkspaceSubdomain(hostname: string): string | null {
  const parts = hostParts(hostname);
  if (parts.length <= 2) return null;

  const subdomain = parts[0];
  if (!subdomain || subdomain === "localhost") return null;
  if (isReservedHost(subdomain)) return null;
  if (HOST_TO_PROJECTION[subdomain]) return null;

  return subdomain;
}

export const HOST_TO_PROJECTION: Record<string, ProjectionId> = {
  founderops: "founderops",
  founder: "founder",
  sales: "sales",
  "account-success": "account-success",
  cs: "cs",
  "technical-account-success": "technical-account-success",
  businessops: "businessops",
  operations: "operations",
  ops: "ops",
  finance: "finance",
  revops: "revops",
  marketing: "marketing",
  content: "content",
  service: "service",
  productengineering: "productengineering",
  product: "product",
  engineering: "engineering",
  personal: "personal",
  humanresources: "humanresources",
  legal: "legal",
  support: "support",
  brandstore: "brandstore",
  orgmemory: "orgmemory",
  "book-of-records": "book-of-records",
  "business-intelligence": "business-intelligence",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
};
