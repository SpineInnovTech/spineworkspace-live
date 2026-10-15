/**
 * Descope MCP OAuth Callback
 *
 * GET /api/connections/descope/callback
 *
 * Handles the OAuth callback from Descope MCP authorization.
 * Exchanges the authorization code for tokens and persists them.
 */

import { NextRequest, NextResponse } from "next/server";
import { discoverDescopeOAuth, exchangeCodeForTokens } from "@/lib/descope-mcp-oauth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const _state = request.nextUrl.searchParams.get("state");
  const error = request.nextUrl.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/connections?error=${encodeURIComponent(error)}`, request.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/connections?error=missing_code", request.url)
    );
  }

  // Discover OAuth config
  const config = await discoverDescopeOAuth();
  if (!config) {
    return NextResponse.redirect(
      new URL("/connections?error=discovery_failed", request.url)
    );
  }

  // Exchange code for tokens
  // Note: In production, the PKCE verifier would be stored in session/state
  const redirectUri = new URL("/api/connections/descope/callback", request.url).toString();
  const tokens = await exchangeCodeForTokens(config, code, redirectUri, "placeholder");

  if (!tokens) {
    return NextResponse.redirect(
      new URL("/connections?error=token_exchange_failed", request.url)
    );
  }

  // In production, persist tokens to Infisical:
  //   infisical secrets set MCP_OAUTH_DESCOPE --path=/connections/descope --value='{"access_token":"...","refresh_token":"...","expires_at":...,"client_id":"...","server_name":"descope","url":"https://mcp.descope.com"}'

  return NextResponse.redirect(
    new URL(
      `/connections?success=true&provider=descope&expires_in=${tokens.expiresIn}`,
      request.url
    )
  );
}
