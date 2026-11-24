/**
 * Clerk OAuth resource-server boundary for the public Spine Network MCP.
 *
 * Clerk verifies OAuth token authenticity (including opaque-token introspection).
 * We additionally require exact per-request audience/issuer/expiry for verified
 * JWTs; no unverified payload ever grants an actor. No browser session tokens.
 * D1 membership and governed MCP tool policy remain separate, later checks.
 */
import { createClerkClient } from "@clerk/backend";

export const DEFAULT_MCP_RESOURCE_URL = "https://mcp.spineworkspace.com/mcp";
export const DEFAULT_CLERK_OAUTH_ISSUER = "https://clerk.spineworkspace.com";

export type ClerkMcpEnv = {
  MCP_RESOURCE_URL?: string;
  CLERK_OAUTH_ISSUER?: string;
  CLERK_SECRET_KEY?: string;
  CLERK_PUBLISHABLE_KEY?: string;
};

export type ClerkMcpActor = {
  user_id: string;
  client_id?: string;
  scope: string;
  /** Explicitly selected among the subject's verified D1 memberships. */
  tenantHint?: string;
};

export type ClerkMcpVerification =
  | { kind: "authenticated"; actor: ClerkMcpActor }
  | { kind: "invalid" }
  | { kind: "unavailable" };

export function mcpResourceForPath(path: string, env: ClerkMcpEnv): string {
  const resource = new URL(env.MCP_RESOURCE_URL || DEFAULT_MCP_RESOURCE_URL);
  if (resource.protocol !== "https:" || resource.username || resource.password || resource.search || resource.hash || resource.pathname !== "/mcp") {
    throw new Error("MCP_RESOURCE_URL must be an absolute HTTPS URL with exact /mcp path");
  }
  if (path === "/") return resource.origin;
  if (path === "/mcp" || path.startsWith("/mcp/")) return resource.toString();
  throw new Error("Unexpected MCP resource path");
}

/** RFC 9728 path insertion: https://host/mcp -> https://host/.well-known/oauth-protected-resource/mcp */
export function clerkProtectedResourceMetadataUrl(resource: string): string {
  const url = new URL(resource);
  const path = url.pathname.replace(/\/$/, "");
  return url.origin + "/.well-known/oauth-protected-resource" + (path === "" ? "" : path);
}

export function clerkProtectedResourceMetadata(resource: string, env: ClerkMcpEnv) {
  return {
    resource,
    authorization_servers: [env.CLERK_OAUTH_ISSUER || DEFAULT_CLERK_OAUTH_ISSUER],
    bearer_methods_supported: ["header"],
    scopes_supported: [
      "mcp:tools", "mcp:resources", "tenant:read", "tenant:write",
      "memory:read", "memory:write", "continuity:read",
      "continuity:observe", "continuity:think", "continuity:write",
      "continuity:approve", "context:share",
    ],
  };
}

export function clerkMcpChallenge(resource: string, hasToken: boolean): string {
  const metadata = clerkProtectedResourceMetadataUrl(resource);
  return hasToken
    ? 'Bearer error="invalid_token", resource_metadata="' + metadata + '"'
    : 'Bearer resource_metadata="' + metadata + '"';
}

function readVerifiedJwtClaims(token: string): Record<string, unknown> | null {
  // Called only AFTER authenticateRequest has verified signature and token type.
  const parts = token.split(".");
  if (parts.length !== 3 || !/^[A-Za-z0-9_-]+$/.test(parts[1])) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
    const value: unknown = JSON.parse(decoded);
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

export async function verifyClerkMcpOAuth(
  token: string,
  env: ClerkMcpEnv,
  resource: string,
  tenantHint?: string
): Promise<ClerkMcpVerification> {
  if (!token || !env.CLERK_SECRET_KEY || !env.CLERK_PUBLISHABLE_KEY) {
    return token ? { kind: "unavailable" } : { kind: "invalid" };
  }

  const expectedIssuer = env.CLERK_OAUTH_ISSUER || DEFAULT_CLERK_OAUTH_ISSUER;
  try {
    const client = createClerkClient({
      secretKey: env.CLERK_SECRET_KEY,
      publishableKey: env.CLERK_PUBLISHABLE_KEY,
    });
    // Clerk's resource-aware verification handles both JWTs and opaque tokens.
    // acceptsToken excludes Clerk session, API-key and M2M token types.
    const state = await client.authenticateRequest(
      new Request(resource, { headers: { authorization: "Bearer " + token } }),
      { acceptsToken: "oauth_token", audience: resource }
    );
    if (!state.isAuthenticated) return { kind: "invalid" };
    const auth = state.toAuth();
    if (auth.tokenType !== "oauth_token" || !auth.userId) return { kind: "invalid" };

    if (token.split(".").length === 3) {
      // Post-verification defense against SDK versions without strict JWT
      // audience enforcement. Never treat parsing as authentication.
      const claims = readVerifiedJwtClaims(token);
      const audiences = Array.isArray(claims?.aud) ? claims.aud : [claims?.aud];
      if (
        claims?.iss !== expectedIssuer ||
        typeof claims.exp !== "number" ||
        !Number.isFinite(claims.exp) ||
        claims.exp <= Date.now() / 1000 ||
        !audiences.includes(resource)
      ) return { kind: "invalid" };
    }
    // Opaque tokens have no locally inspectable claims. Clerk's
    // authenticateRequest performs resource-aware introspection above.
    const rawScopes: unknown = auth.scopes;
    const scopes = Array.isArray(rawScopes)
      ? rawScopes.filter((value): value is string => typeof value === "string" && value.length > 0)
      : typeof rawScopes === "string" ? rawScopes.split(/\s+/).filter(Boolean) : [];
    // The private Gateway alone mints the reserved internal capability scope.
    if (!scopes.length || scopes.includes("internal")) return { kind: "invalid" };

    return {
      kind: "authenticated",
      actor: {
        user_id: auth.userId,
        client_id: typeof auth.clientId === "string" ? auth.clientId : undefined,
        scope: scopes.join(" "),
        tenantHint: tenantHint?.trim() || undefined,
      },
    };
  } catch {
    // Clerk/signing-key/introspection outages must not silently downgrade
    // a credential to an unauthenticated token or fall back to legacy auth.
    return { kind: "unavailable" };
  }
}
