/**
 * GET /.well-known/oauth-protected-resource
 *
 * RFC 9449 / MCP Specification — OAuth 2.0 Protected Resource Metadata.
 *
 * MCP clients that connect to the IW Spine Tools endpoint use this document
 * to discover the Gateway's authorization server before requesting tokens.
 *
 * The document is public (no auth required) and must be served with CORS
 * so MCP hosts running in-browser or in a sandbox can fetch it.
 *
 * Authority: IMPLEMENTATION_CONTRACT_v1.1.md §3
 *   "AI and MCP consumers use the public OAuth-protected MCP boundary."
 */

import { GATEWAY_ORIGIN, PLATFORM_ORIGIN } from "@/lib/runtime-url-bindings";
import { NextResponse } from "next/server";

// The response is stable — cache for 5 minutes at the edge, 1 hour at clients.
export const revalidate = 300;

const gatewayOrigin = process.env.NEXT_PUBLIC_GATEWAY_ENDPOINT
  ? new URL(process.env.NEXT_PUBLIC_GATEWAY_ENDPOINT).origin
  : GATEWAY_ORIGIN;

const platformOrigin = process.env.NEXT_PUBLIC_SPINE_ENDPOINT
  ? new URL(process.env.NEXT_PUBLIC_SPINE_ENDPOINT).origin
  : PLATFORM_ORIGIN;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
  "Cache-Control": "public, max-age=3600, s-maxage=300",
} as const;

export async function GET() {
  /**
   * RFC 9449 §3 — Protected Resource Metadata.
   *
   * Fields:
   *   resource               — the canonical resource server identifier (this platform)
   *   authorization_servers  — the Gateway's authorization server(s)
   *   bearer_methods_supported — "header" only; query param Bearer is never accepted
   *   scopes_supported       — canonical Gateway JWT scopes from auth package
   *   resource_documentation — link to developer docs
   *
   * The MCP client uses `authorization_servers[0]` to discover the AS metadata
   * at `{as}/.well-known/oauth-authorization-server` (RFC 8414).
   */
  return NextResponse.json(
    {
      resource: platformOrigin,
      authorization_servers: [gatewayOrigin],
      bearer_methods_supported: ["header"],
      scopes_supported: ["read", "write", "admin", "webhook", "mcp"],
      resource_documentation: "https://docs.spineworkspace.com/api/mcp",
    },
    { headers: CORS_HEADERS }
  );
}

/** OPTIONS — pre-flight for in-browser MCP clients. */
export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
