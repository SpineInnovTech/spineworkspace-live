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
  founderops: "founderops",
  sales: "sales",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  businessops: "businessops",
  finance: "finance",
  revops: "revops",
  marketing: "marketing",
  content: "content",
  service: "service",
  productengineering: "productengineering",
  personal: "personal",
  humanresources: "humanresources",
  legal: "legal",
  support: "support",
  ops: "ops",
  brandstore: "brandstore",
  orgmemory: "orgmemory",
};
