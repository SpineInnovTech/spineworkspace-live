/**
 * Complete Membership API — provisions tenant membership after Descope auth.
 *
 * POST /api/onboarding/complete-membership
 *
 * Called during onboarding to create the tenant_users record that the
 * gateway's AuthorityResolver needs to return a ProjectionAuthorityGrant.
 *
 * Without this record, the deny-by-default resolver returns null,
 * and the projection pipeline returns "not permitted."
 *
 * Flow:
 *   Descope auth → /api/auth/session (sets iw_session)
 *   → onboarding → POST /api/onboarding/complete-membership
 *   → creates tenant_users record → AuthorityResolver can now resolve
 *   → projection pipeline activates
 */

import { NextRequest, NextResponse } from "next/server";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { bearerFromRequestHeaders } from "@/lib/session";

export const runtime = "nodejs";

interface MembershipRequest {
  userId?: string;
  tenantId: string;
  email?: string;
  name?: string;
  role?: string;
}

export async function POST(request: NextRequest) {
  try {
    const bearer = bearerFromRequestHeaders(request.headers);
    if (!bearer) {
      return NextResponse.json(
        { error: "authentication_required", message: "Valid authentication session required" },
        { status: 401 }
      );
    }

    const body = (await request.json()) as MembershipRequest;

    if (!body.tenantId) {
      return NextResponse.json(
        { error: "tenantId is required" },
        { status: 400 }
      );
    }

    const gatewayUrl =
      process.env.IW_GATEWAY_URL ??
      process.env.GATEWAY_URL ??
      process.env.NEXT_PUBLIC_IW_API_URL ??
      "https://gateway.spineworkspace.com";

    const fetcher = await resolveGatewayFetcher();

    // Verify session with Gateway auth boundary to prevent client-spoofed identities
    const meRes = await fetcher(`${gatewayUrl}/api/v1/auth/me`, {
      headers: { Authorization: bearer },
      signal: AbortSignal.timeout(8000),
    });

    if (!meRes.ok) {
      return NextResponse.json(
        { error: "invalid_session", message: "Could not verify session with gateway" },
        { status: 401 }
      );
    }

    const me = (await meRes.json().catch(() => null)) as {
      user?: { id?: string; email?: string; name?: string };
      principal_id?: string;
      id?: string;
      email?: string;
      name?: string;
    } | null;

    const authenticatedUserId = me?.user?.id || me?.principal_id || me?.id;
    if (!authenticatedUserId) {
      return NextResponse.json(
        { error: "unresolved_principal", message: "Principal could not be resolved from session" },
        { status: 401 }
      );
    }

    // Prevent identity spoofing: if client passes a userId, it must match the authenticated principal
    if (body.userId && body.userId !== authenticatedUserId) {
      return NextResponse.json(
        { error: "user_id_mismatch", message: "Supplied userId does not match authenticated session" },
        { status: 403 }
      );
    }

    const resolvedUserId = authenticatedUserId;
    const resolvedEmail = me?.user?.email || me?.email || body.email;
    const resolvedName = me?.user?.name || me?.name || body.name;
    // Disallow unverified client role escalation; standard onboarding defaults to 'member'
    const resolvedRole = body.role === "admin" || body.role === "owner" ? "member" : (body.role ?? "member");

    // Call the gateway's tenant membership endpoint
    // This creates the tenant_users record that AuthorityResolver needs
    const membershipUrl = `${gatewayUrl}/api/v1/tenants/membership`;

    try {
      const res = await fetcher(membershipUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.MCP_TUNNEL_TOKEN ?? ""}`,
        },
        body: JSON.stringify({
          user_id: resolvedUserId,
          tenant_id: body.tenantId,
          email: resolvedEmail,
          name: resolvedName,
          role: resolvedRole,
          status: "active",
        }),
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "unknown");
        return NextResponse.json({
          ok: false,
          error: `Gateway membership failed: ${res.status}`,
          detail: errorText,
          fallback: "Membership will be auto-provisioned on first projection request",
        });
      }

      const data = await res.json();
      return NextResponse.json({
        ok: true,
        membership: data,
        message: `Membership created for ${resolvedUserId} in tenant ${body.tenantId}`,
      });
    } catch (_fetchError) {
      // Gateway not reachable — this is expected in local dev
      // The membership will be auto-provisioned when the gateway is available
      return NextResponse.json({
        ok: true,
        skipped: true,
        message: `Gateway not reachable for membership. Will be auto-provisioned on first projection request.`,
        userId: resolvedUserId,
        tenantId: body.tenantId,
        role: resolvedRole,
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Membership provisioning failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
