/**
 * Demo Login — development/testing only.
 *
 * Creates a structurally valid JWT for P0-C runtime certification.
 * NOT a production auth path. NOT a Descope bypass.
 *
 * The Gateway remains the authoritative verifier — this JWT will be
 * validated by the Gateway on every downstream call. If the Gateway
 * rejects it, the projection pipeline returns UNAUTHORIZED.
 *
 * Usage:
 *   POST /api/auth/demo-login
 *   { "entryDomain": "sales", "returnTo": "/workspace/work/sales/dashboard" }
 *
 * Returns:
 *   { authenticated: true, userId: "...", returnTo: "..." }
 *   Sets iw_session cookie.
 */

import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_SESSION_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

const DEMO_USER = {
  sub: "demo-user-001",
  email: "demo@integratewise.ai",
  name: "Demo User",
  tenant_id: "demo-tenant-001",
  workspace_id: "demo-workspace-001",
  role: "admin",
};

function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function createDemoJwt(): string {
  const header = { alg: "HS256", typ: "JWT", kid: "demo-key" };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: "demo.integratewise.ai",
    aud: "gateway.integratewise.ai",
    sub: DEMO_USER.sub,
    email: DEMO_USER.email,
    name: DEMO_USER.name,
    tenant_id: DEMO_USER.tenant_id,
    workspace_id: DEMO_USER.workspace_id,
    role: DEMO_USER.role,
    authMethod: "demo",
    authTokenType: "accessToken",
    iat: now,
    exp: now + 3600, // 1 hour
    nbf: now,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));

  // Demo JWT — NOT cryptographically signed.
  // The Gateway will validate or reject it based on its own verification.
  // For local dev, the Gateway's PERMISSIVE_AUTH or structural validation applies.
  const signature = base64UrlEncode("demo-signature-not-for-production");

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export async function POST(request: NextRequest) {
  // Only available in development
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Demo login is not available in production" },
      { status: 403 }
    );
  }

  let body: { entryDomain?: string; returnTo?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    // No body is fine
  }

  const credential = createDemoJwt();
  const returnTo = body.returnTo
    ?? (body.entryDomain ? `/workspace/work/${body.entryDomain}/dashboard` : "/workspace/home");

  const response = NextResponse.json({
    authenticated: true,
    userId: DEMO_USER.sub,
    tenantId: DEMO_USER.tenant_id,
    workspaceId: DEMO_USER.workspace_id,
    entryDomain: body.entryDomain ?? null,
    returnTo,
    note: "Demo session — Gateway will validate on each request",
  });

  response.cookies.set(PLATFORM_SESSION_COOKIE, credential, {
    httpOnly: true,
    secure: false, // localhost
    sameSite: "lax",
    path: "/",
    maxAge: 3600,
  });

  return response;
}
