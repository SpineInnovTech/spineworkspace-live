/**
 * Universal Auth API
 *
 * Universal identity, tenant, consent, delegation, and client authorization.
 * Used by every host platform.
 */

import { NextRequest, NextResponse } from "next/server";
import { getProjectConfig } from "@integratewise/contracts";

// GET /api/v1/auth/session - Get current session
export async function GET(request: NextRequest) {
  const tenantId = request.headers.get("x-tenant-id") || "integratewise-dev";
  const projectConfig = getProjectConfig(tenantId);

  return NextResponse.json({
    tenant_id: tenantId,
    session: {
      user_id: request.headers.get("x-user-id"),
      host_id: request.headers.get("x-host-id"),
      scopes: request.headers.get("x-scopes")?.split(",") || [],
      capabilities: request.headers.get("x-capabilities")?.split(",") || [],
    },
    project_config: projectConfig
      ? {
          tenant_id: projectConfig.tenant_id,
          profile: projectConfig.profile,
          mcp_pool: projectConfig.mcp_pool,
        }
      : null,
  });
}

// POST /api/v1/auth/login - Initiate login flow
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { host_id, redirect_uri, scopes } = body;

  // In production: redirect to Descope Inbound App authorization endpoint
  // with PKCE, exact redirect URI validation, and consent flow

  return NextResponse.json({
    auth_url: `https://auth.integratewise.ai/oauth/authorize?client_id=${host_id}&redirect_uri=${encodeURIComponent(redirect_uri)}&scope=${scopes?.join(" ")}&response_type=code&state=${crypto.randomUUID()}`,
    state: crypto.randomUUID(),
  });
}
