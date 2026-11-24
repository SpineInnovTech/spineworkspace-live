/**
 * MCP Pool — API key authorization.
 *
 * The Pool is an INTERNAL control plane reached over Cloudflare service
 * bindings; it has no public route. This guard is defense-in-depth: an opt-in
 * bearer check that is DORMANT unless `MCP_POOL_API_KEY` is provisioned as a
 * Worker secret.
 *
 *   - Key not set  -> "disabled": requests pass through unchanged. This keeps
 *     the internal-only, service-binding behavior (and existing callers such as
 *     gateway and task-management) working exactly as before.
 *   - Key set      -> consequential routes require `Authorization: Bearer <key>`.
 *     Callers that reach the Pool over HTTP must forward the same secret.
 *
 * Enabling the guard is therefore a deliberate two-step operator action: set
 * the secret on the Pool AND have every caller forward it. Until then the guard
 * stays out of the internal worker-to-worker path.
 */

export interface AuthEnv {
  /** Bearer secret. Required in test/production (fails closed with missing_config). */
  MCP_POOL_API_KEY?: string;
  /** Runtime environment name. */
  ENVIRONMENT?: string;
}

export type AuthResult = "disabled" | "missing_config" | "ok" | "missing_token" | "invalid_token";

/**
 * Constant-time string comparison. The length check leaks length (standard and
 * acceptable for an API key); the byte loop does not short-circuit on the first
 * differing byte, so it does not leak where two equal-length values diverge.
 */
export function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

/** Extract the token from an `Authorization: Bearer <token>` header. */
export function extractBearer(header: string | null | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

/**
 * Evaluate the API-key guard for a request.
 *
 * In "test" or "production", fails closed with "missing_config" when no key is
 * configured. In local/development environments, returns "disabled" when unset.
 */
export function checkApiKey(env: AuthEnv, authHeader: string | null | undefined): AuthResult {
  const configured = env.MCP_POOL_API_KEY?.trim();
  if (!configured) {
    if (env.ENVIRONMENT === "production" || env.ENVIRONMENT === "test") {
      return "missing_config";
    }
    return "disabled";
  }
  const token = extractBearer(authHeader);
  if (!token) return "missing_token";
  return timingSafeEqual(token, configured) ? "ok" : "invalid_token";
}
