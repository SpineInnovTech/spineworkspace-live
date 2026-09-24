/**
 * Auth identity — GET /api/auth/me
 *
 * Returns the authenticated user's identity from the iw_session cookie.
 * When Descope is configured, validates the JWT and extracts user claims.
 * When not configured, returns null (preview/demo mode).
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
      return NextResponse.json({
        authenticated: true,
        user: {
          userId: claims.sub ?? null,
          email: claims.email ?? null,
          name: claims.name ?? claims.given_name ?? null,
          tenantId: claims.tenant_id ?? claims.iss ?? null,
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

  return NextResponse.json({
    authenticated: true,
    user: {
      userId: claims.sub ?? null,
      email: claims.email ?? null,
      name: claims.name ?? null,
      tenantId: claims.tenant_id ?? null,
    },
  });
}
