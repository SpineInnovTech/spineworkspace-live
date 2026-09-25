/**
 * Auth identity — GET /api/auth/me
 *
 * Returns the authenticated user's identity from the iw_session cookie.
 * When Descope is configured, validates the JWT and extracts user claims
 * including roles and accessible domains.
 *
 * This is the bridge between Descope auth and the onboarding flow.
 */

import { NextResponse } from "next/server";
import { createSdk } from "@descope/nextjs-sdk/server";
import { PLATFORM_SESSION_COOKIE, readCookieValue } from "@/lib/session";

export const runtime = "nodejs";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

/**
 * Map Descope roles to accessible domain IDs.
 * Roles come from Descope tenant/user role assignments.
 */
function resolveAccessibleDomains(roles: string[]): string[] {
  const domains = new Set<string>();

  // Role → domain mapping
  const roleDomainMap: Record<string, string[]> = {
    admin: ["bizops", "finance", "marketing", "salesops", "product-engineering", "service", "it-admin", "procurement", "revops", "personal"],
    founder: ["bizops", "finance", "marketing", "salesops", "product-engineering", "revops", "personal"],
    "sales-manager": ["salesops", "revops", "leads", "personal"],
    "sales-rep": ["salesops", "leads", "personal"],
    "marketing-manager": ["marketing", "leads", "personal"],
    "finance-manager": ["finance", "procurement", "personal"],
    "engineering-manager": ["product-engineering", "personal"],
    "cs-manager": ["account-success", "service", "personal"],
    "support-agent": ["service", "personal"],
    "it-admin": ["it-admin", "personal"],
    user: ["personal"],
  };

  for (const role of roles) {
    const mapped = roleDomainMap[role.toLowerCase()];
    if (mapped) {
      for (const domain of mapped) domains.add(domain);
    }
  }

  // If no roles matched, give default access
  if (domains.size === 0) {
    domains.add("personal");
  }

  return [...domains].sort();
}

export async function GET(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const token = readCookieValue(cookieHeader, PLATFORM_SESSION_COOKIE);

  if (!token) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;

  if (projectId) {
    try {
      const sdk = createSdk({ projectId });
      const info = await sdk.validateSession(token);
      const claims = decodeJwtPayload(String(info?.token?.jwt || token));
      if (!claims) {
        return NextResponse.json({ authenticated: false, user: null });
      }

      // Extract roles from Descope claims
      const roles = Array.isArray(claims.roles)
        ? (claims.roles as string[])
        : typeof claims.role === "string"
        ? [claims.role]
        : [];

      // Extract permissions if present
      const permissions = Array.isArray(claims.permissions)
        ? (claims.permissions as string[])
        : [];

      // Resolve accessible domains from roles
      const accessibleDomains = resolveAccessibleDomains(roles);

      return NextResponse.json({
        authenticated: true,
        user: {
          userId: claims.sub ?? null,
          email: claims.email ?? null,
          name: claims.name ?? claims.given_name ?? null,
          tenantId: claims.tenant_id ?? claims.iss ?? null,
          roles,
          permissions,
          accessibleDomains,
        },
      });
    } catch {
      return NextResponse.json({ authenticated: false, user: null });
    }
  }

  // No Descope configured — structurally valid JWT only
  const claims = decodeJwtPayload(token);
  if (!claims) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const roles = Array.isArray(claims.roles)
    ? (claims.roles as string[])
    : typeof claims.role === "string"
    ? [claims.role]
    : ["user"];

  return NextResponse.json({
    authenticated: true,
    user: {
      userId: claims.sub ?? null,
      email: claims.email ?? null,
      name: claims.name ?? null,
      tenantId: claims.tenant_id ?? null,
      roles,
      permissions: [],
      accessibleDomains: resolveAccessibleDomains(roles),
    },
  });
}
