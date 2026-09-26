/**
 * Demo Login — development harness only.
 *
 * NOT a product authentication path. Descope is the sole identity authority.
 *
 * This endpoint exists strictly for UI/error-path testing in local development.
 * It fails closed independently — hiding the button is not the security boundary.
 *
 * Requirements to activate:
 *   NODE_ENV !== "production"
 *   AND DEMO_AUTH_ENABLED === "true"
 *   AND non-production hostname
 *
 * The Gateway still validates or rejects the JWT on every downstream call.
 */

import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_SESSION_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isDevEnvironment(request: NextRequest): boolean {
  const hostname = request.nextUrl.hostname;
  const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
  const isNotProduction = process.env.NODE_ENV !== "production";
  const isExplicitlyEnabled = process.env.DEMO_AUTH_ENABLED === "true";
  return isLocalhost && isNotProduction && isExplicitlyEnabled;
}

const base64Url = (input: string | Buffer) =>
  Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/**
 * HS256-signed with DEMO_AUTH_SECRET — the same secret the Gateway holds.
 * The Gateway rejects the token if the signature does not verify, so the
 * cookie cannot be forged by anyone without the secret.
 */
function createDemoJwt(secret: string): string {
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT", kid: "demo-dev-only" }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64Url(JSON.stringify({
    iss: "demo-dev-only",
    aud: "gateway",
    sub: "demo-user-001",
    email: "demo@spineworkspace.com",
    name: "Demo User",
    role: "admin",
    authMethod: "demo-dev-only",
    iat: now,
    exp: now + 3600,
  }));
  const signature = base64Url(createHmac("sha256", secret).update(`${header}.${payload}`).digest());

  return `${header}.${payload}.${signature}`;
}

export async function POST(request: NextRequest) {
  const secret = process.env.DEMO_AUTH_SECRET;
  if (!isDevEnvironment(request) || !secret || secret.length < 32) {
    return NextResponse.json(
      { error: "Demo login is not available" },
      { status: 403 }
    );
  }

  let body: { entryDomain?: string; returnTo?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch { /* no body is fine */ }

  const credential = createDemoJwt(secret);
  const returnTo = body.returnTo
    ?? (body.entryDomain ? `/workspace/work/${body.entryDomain}/dashboard` : "/workspace/home");

  const response = NextResponse.json({
    authenticated: true,
    userId: "demo-user-001",
    // Tenant/workspace are NOT asserted here — the Gateway resolves them
    // server-side from the verified principal (One Access).
    entryDomain: body.entryDomain ?? null,
    returnTo,
    note: "Development harness only — Gateway validates on every request",
  });

  response.cookies.set(PLATFORM_SESSION_COOKIE, credential, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: 3600,
  });

  return response;
}
