import { randomBytes } from "crypto";

// ============================================================================
// Managed platform keys
//
// These are secrets the platform generates for itself — not provider
// credentials, which stay with the connector authority. Each one is created
// once per environment at provision/bind time, stored in Infisical, and bound
// into the Worker that consumes it.
//
// Generation deliberately never happens at request time. A signing key minted
// per invocation would differ between isolates, so nothing it signed could be
// verified afterwards. The runtime reads these keys and fails closed when one
// is absent; only this provisioning path creates them.
// ============================================================================

export interface ManagedKey {
  /** Environment variable / Infisical secret name. */
  readonly name: string;
  /** Entropy in bytes before base64url encoding. 32 = 256 bits. */
  readonly bytes: number;
  /** What the key authenticates or signs. */
  readonly purpose: string;
  /** Workers that bind it. */
  readonly boundBy: readonly string[];
}

export const MANAGED_KEYS: readonly ManagedKey[] = [
  {
    name: "SIGNATURE_KEY",
    bytes: 32,
    purpose: "HMAC-SHA256 over governance decisions and audit entries (tamper evidence)",
    boundBy: ["services/intelligence"],
  },
  {
    name: "SERVICE_SECRET",
    bytes: 32,
    purpose: "Service-to-service authentication on the x-service-auth header",
    boundBy: ["services/intelligence", "services/mcp-connector"],
  },
  {
    name: "MCP_API_KEY",
    bytes: 32,
    purpose: "Bearer credential for governed MCP Spine tool calls",
    boundBy: ["services/intelligence"],
  },
] as const;

export function findManagedKey(name: string): ManagedKey | undefined {
  return MANAGED_KEYS.find((key) => key.name === name.toUpperCase());
}

/**
 * Generate a new value for a managed key.
 *
 * base64url keeps the value safe to carry in headers and env files without
 * escaping, and `randomBytes` is the CSPRNG — never `Math.random`.
 */
export function generateKeyValue(key: ManagedKey): string {
  return randomBytes(key.bytes).toString("base64url");
}

/** Redact a secret for logs: enough to correlate, never enough to use. */
export function fingerprint(value: string): string {
  return `${value.slice(0, 4)}…${value.slice(-4)} (${value.length} chars)`;
}
