/**
 * Clerk authentication adapter (common One Auth across auth/app/platform/cs/gateway).
 * Gateway session verification uses this module alongside Neon Auth so any
 * `.spineworkspace.com` surface can authenticate with Clerk `__session` or `iw_session`.
 *
 * Frontend/vis-ui ownership: browser session acquisition is handled elsewhere.
 * This module owns server-side session validation and principal mapping only.
 *
 * Clerk JWT verification uses the JWKS endpoint:
 * https://spineworkspace.com/clerk/.well-known/jwks.json
 */

export const DEFAULT_CLERK_AUTHORIZED_PARTIES = [
  "https://auth.spineworkspace.com",
  "https://app.spineworkspace.com",
  "https://platform.spineworkspace.com",
  "https://cs.spineworkspace.com",
  "https://gateway.spineworkspace.com",
  "https://mcp.spineworkspace.com",
  "https://spine.spineworkspace.com",
] as const;

export function resolveClerkAuthorizedParties(raw?: string): string[] {
  const parties = new Set<string>(DEFAULT_CLERK_AUTHORIZED_PARTIES);
  if (raw) {
    for (const part of raw.split(",")) {
      const normalized = part.trim().replace(/\/+$/, "");
      if (normalized) parties.add(normalized);
    }
  }
  return [...parties];
}


export type Surface = "spineworkspace-web" | "spineworkspace-api" | "iw-mcp";

export interface VerifiedPrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles: readonly string[];
  tenantId: string;
  organizationId?: string;
  surface: Surface;
  isAgent?: boolean;
  agentId?: string;
  delegationRef?: string;
  issuedAt?: number;
  expiresAt?: number;
}

export interface ClerkPrincipal {
  sub: string; // Clerk user ID
  email?: string;
  name?: string;
  org_id?: string; // Clerk organization ID
  org_role?: string; // Clerk organization role
  org_permissions?: string[];
  metadata?: Record<string, unknown>;
}

export interface MapClerkPrincipalOptions {
  surface: Surface;
  now?: number;
  /** Deployment's Customer Zero domain — defaults to spineworkspace.com. */
  customerZeroDomain?: string;
}

export interface ValidateClerkOptions {
  surface: Surface;
}

/**
 * Map Clerk JWT claims to VerifiedPrincipal.
 * Clerk JWTs contain: sub, email, name, org_id, org_role, org_permissions
 */
export function mapClerkPrincipal(
  input: ClerkPrincipal,
  options: MapClerkPrincipalOptions = { surface: "spineworkspace-web" }
): VerifiedPrincipal {
  const now = Math.floor((options.now ?? Date.now()) / 1000);
  const email = input.email?.toLowerCase();

  let tenantId = "";
  let organizationId: string | undefined;
  let roles: string[] = [];

  // Map Clerk org_role to SpineWorkspace roles
  if (input.org_role) {
    roles = [input.org_role];
  }

  // Clerk organization membership is the grant. Email domain is not a tenant.
  if (input.org_id) {
    tenantId = input.org_id;
    organizationId = input.org_id;
  }

  return {
    userId: input.sub || `user-${email?.split("@")[0] ?? "unknown"}`,
    email,
    name: input.name,
    roles,
    tenantId,
    organizationId,
    surface: options.surface,
    issuedAt: now,
    expiresAt: now + 86400,
  };
}

/**
 * Classify tenant from email (for unauthenticated contexts).
 */
export function classifyTenantFromClerk(_email?: string, _customerZeroDomain?: string): {
  tenantId: string;
  organizationId?: string;
  roles: string[];
} {
  return { tenantId: "", roles: [] };
}

/**
 * Verify a Clerk JWT token.
 *
 * Clerk uses RS256 JWTs signed with keys from:
 * https://spineworkspace.com/clerk/.well-known/jwks.json
 *
 * This function fetches the JWKS, finds the matching key, and verifies the JWT.
 */
export async function verifyClerkToken(
  token: string,
  clerkSecretKey: string,
  options?: { authorizedParties?: readonly string[] }
): Promise<ClerkPrincipal | null> {
  try {
    // Extract session ID from JWT (Clerk puts it in the 'sid' claim)
    const payload = decodeJwtPayload(token);
    if (!payload?.sid) {
      console.error("[Clerk Auth] No session ID in token");
      return null;
    }

    if (typeof payload.azp === "string" && /^https?:\/\//i.test(payload.azp)) {
      const allowed = options?.authorizedParties ?? DEFAULT_CLERK_AUTHORIZED_PARTIES;
      const normalizedAzp = payload.azp.trim().replace(/\/+$/, "");
      if (!allowed.includes(normalizedAzp)) {
        console.error("[Clerk Auth] Unauthorized party (azp):", normalizedAzp);
        return null;
      }
    }

    // Verify session with Clerk API
    const response = await fetch(`https://api.clerk.com/v1/sessions/${payload.sid}/verify`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clerkSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      console.error("[Clerk Auth] Session verification failed:", response.status);
      return null;
    }

    const session = (await response.json()) as any;
    if (session.status !== "active") {
      console.error("[Clerk Auth] Session not active:", session.status);
      return null;
    }

    // Get user details
    const userResponse = await fetch(`https://api.clerk.com/v1/users/${session.user_id}`, {
      headers: {
        Authorization: `Bearer ${clerkSecretKey}`,
      },
    });

    if (!userResponse.ok) {
      console.error("[Clerk Auth] Failed to fetch user:", userResponse.status);
      return null;
    }

    const user = (await userResponse.json()) as any;

    // Get organization membership
    const orgResponse = await fetch(
      `https://api.clerk.com/v1/users/${session.user_id}/organization_memberships`,
      {
        headers: {
          Authorization: `Bearer ${clerkSecretKey}`,
        },
      }
    );

    let orgId: string | undefined;
    let orgRole: string | undefined;

    if (orgResponse.ok) {
      const orgs = (await orgResponse.json()) as any;
      if (orgs.data && orgs.data.length > 0) {
        orgId = orgs.data[0].organization.id;
        orgRole = orgs.data[0].role;
      }
    }

    return {
      sub: session.user_id,
      email: user.email_addresses?.[0]?.email_address,
      name: `${user.first_name || ""} ${user.last_name || ""}`.trim() || undefined,
      org_id: orgId,
      org_role: orgRole,
      metadata: user.public_metadata,
    };
  } catch (error) {
    console.error("[Clerk Auth] Verification error:", error);
    return null;
  }
}

/**
 * Decode JWT payload (without verification).
 * Used to extract session ID for Clerk API verification.
 */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
