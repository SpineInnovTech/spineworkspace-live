/**
 * GET /api/v1/connectors/mcp-pool
 *
 * INTERNAL — Platform → MCP channel only.
 *
 * This endpoint is consumed by the iw-spine-network-mcp channel frontend and
 * by authenticated operator tooling (e.g. claude_desktop_config generation).
 * It MUST NOT be called by unauthenticated external consumers or by the
 * one-auth frontend. External MCP clients discover the platform via
 * /.well-known/oauth-protected-resource (RFC 9449), then authenticate through
 * the Gateway authorization server — they never call this route directly.
 *
 * Tool contract: the 19 canonical IW Spine Tools are defined in
 * packages/gateway-sdk/spine-tools.ts. Any tool not in that set is not
 * publishable through this route.
 *
 * Query params:
 *   profile  "dev" | "customer-zero"  (default: "customer-zero")
 *   format   "manifest" | "client-config"  (default: "manifest")
 *            - "manifest"       → typed McpPoolManifest (full metadata)
 *            - "client-config"  → mcpServers shape for claude_desktop_config.json
 *   repoRoot string  (dev profile only) override the local repo root path
 *
 * Auth: session cookie OR Bearer API key (same as other /api/v1 routes).
 */

import { type NextRequest, NextResponse } from "next/server";
import { buildManifest, toClientConfig } from "@integratewise/connectors/mcp-pool";
import { resolveActor } from "@/lib/server/session";
import { verifyApiKey } from "@/lib/server/api-keys";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  // ── Auth ─────────────────────────────────────────────────────────────────
  const actor = await resolveActor(req);
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  let authorized = !!actor;

  if (!authorized && bearerToken) {
    // We don't know the tenant yet — try the customer-zero tenant (the only
    // pre-published tenant for this endpoint). A future version can parse the
    // JWT sub claim to extract tenantId before verifying.
    const keyResult = verifyApiKey("iw-customer-zero", bearerToken);
    authorized = !!keyResult;
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── Params ────────────────────────────────────────────────────────────────
  const { searchParams } = req.nextUrl;
  const profileParam = searchParams.get("profile") ?? "customer-zero";
  const format = searchParams.get("format") ?? "manifest";
  const repoRoot = searchParams.get("repoRoot") ?? undefined;

  const profile: "dev" | "customer-zero" =
    profileParam === "dev" ? "dev" : "customer-zero";

  // ── Build manifest ────────────────────────────────────────────────────────
  const manifest = buildManifest(profile, { repoRoot });

  if (format === "client-config") {
    return NextResponse.json(toClientConfig(manifest), {
      headers: {
        "Content-Disposition": `attachment; filename="claude_desktop_config.${profile}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(manifest, {
    headers: { "Cache-Control": "no-store" },
  });
}
