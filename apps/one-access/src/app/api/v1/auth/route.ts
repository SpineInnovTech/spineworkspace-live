/**
 * One Access Auth API
 *
 * Client-facing identity endpoints: session, sign-in, sign-up.
 * Admin routes (capabilities, connections, discovery, marketplace, etc.)
 * are under one-access-console.
 */

import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/v1/auth/session - Get current session
 */
export async function GET(request: NextRequest) {
  const tenantId = request.headers.get("x-tenant-id") || "spineworkspace-dev";
  const userId = request.headers.get("x-user-id");

  return NextResponse.json({
    tenant_id: tenantId,
    user_id: userId,
    authenticated: !!userId,
  });
}

/**
 * POST /api/v1/auth/sign-in - Client sign in
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const { email, password, action } = body;

  // Simplified: in production this would validate credentials
  // and return a session token. Here we return a mock response.
  if (action === "sign-in" && email && password) {
    return NextResponse.json({
      tenant_id: "spineworkspace-dev",
      user_id: "user_123",
      token: "mock_jwt_token",
      redirectTo: "/work",
    });
  }

  if (action === "sign-up" && email) {
    return NextResponse.json({
      tenant_id: "spineworkspace-dev",
      user_id: "user_new",
      token: "mock_jwt_token",
      redirectTo: "/onboarding",
    });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}
