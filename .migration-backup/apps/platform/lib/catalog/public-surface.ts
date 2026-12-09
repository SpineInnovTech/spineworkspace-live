/**
 * The public connector-catalogue surface.
 *
 * D2 (founder, 2026-12-03): the catalogue stays public, but only allowlisted **published metadata**. Tenant
 * connections, configurations, internal integrations and credentials are private, and so is anything that describes a
 * specific caller's connection state.
 *
 * This module is the contract, not a validator of the live endpoint: the Gateway currently returns several
 * connection-shaped fields (measured 2026-12-03), so `catalogViolations()` on the live payload is expected to be
 * non-empty until the Gateway projects the allowlist. That is the finding, not a bug in this file.
 */

/** Fields a public catalogue entry may carry. */
export const PUBLIC_CATALOG_KEYS = [
  "id",
  "name",
  "category",
  "authType",
  "capabilities",
  "supportedCapabilities",
  "supportedEntities",
  "departments",
  "industries",
  "flowType",
  "webhookSupport",
  "connectionMethod",
  "mcpTools",
  "provisioning",
] as const;

/** Fields that describe a caller, a tenant or a secret — never public. */
export const FORBIDDEN_CATALOG_KEYS = [
  "connectedAt",
  "connectionId",
  "connectionScope",
  "status",
  "authorizationReady",
  "tenantId",
  "workspaceId",
  "credentials",
  "config",
  "internal",
  "secret",
  "token",
  "accessToken",
  "refreshToken",
] as const;

const forbidden = new Set<string>(FORBIDDEN_CATALOG_KEYS);

/** Returns `entry.field` for every forbidden field present in a payload. */
export function catalogViolations(payload: unknown): string[] {
  const list = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === "object" &&
        Array.isArray((payload as Record<string, unknown>)["connectors"])
      ? ((payload as Record<string, unknown>)["connectors"] as unknown[])
      : [];

  const violations = new Set<string>();
  for (const entry of list) {
    if (!entry || typeof entry !== "object") continue;
    for (const key of Object.keys(entry as Record<string, unknown>)) {
      if (forbidden.has(key)) violations.add(key);
    }
  }
  return [...violations].sort();
}

/** Projects one entry onto the public allowlist, dropping everything else. */
export function publicCatalogEntry(entry: Record<string, unknown>): Record<string, unknown> {
  const allowed = new Set<string>(PUBLIC_CATALOG_KEYS);
  return Object.fromEntries(Object.entries(entry).filter(([key]) => allowed.has(key)));
}
