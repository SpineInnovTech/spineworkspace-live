import type { ProjectionId } from "./types";

const RESERVED_HOSTS = new Set([
  "www",
  "app",
  "api",
  "auth",
  "platform",
  "docs",
  "localhost",
  "staging",
  "dev",
]);

export function isReservedHost(subdomain: string): boolean {
  return RESERVED_HOSTS.has(subdomain);
}

export function resolveProjectionFromHost(hostname: string): ProjectionId | null {
  const parts = hostname.split(".");
  if (parts.length < 2) return null;

  const subdomain = parts[0];
  if (!subdomain || subdomain === "localhost") return null;
  if (isReservedHost(subdomain)) return null;

  return (HOST_TO_PROJECTION[subdomain] as ProjectionId) ?? null;
}

export const HOST_TO_PROJECTION: Record<string, ProjectionId> = {
  founder: "founder",
  sales: "sales",
  "customer-success": "customer-success",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  marketing: "marketing",
  campaigns: "campaigns",
  finance: "finance",
  operations: "operations",
  product: "product",
  engineering: "engineering",
  support: "support",
  revops: "revops",
  "business-intelligence": "business-intelligence",
  "knowledge-management": "knowledge-management",
  people: "people",
  projects: "projects",
  legal: "legal",
  executive: "executive",
  brandstore: "brandstore",
  "book-of-records": "book-of-records",
  ops: "ops",
};
