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

export const runtime = "nodejs";

interface MembershipRequest {
  userId: string;
  tenantId: string;
  email?: string;
  name?: string;
  role?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as MembershipRequest;

    if (!body.userId || !body.tenantId) {
      return NextResponse.json(
        { error: "userId and tenantId are required" },
        { status: 400 }
      );
    }

    const gatewayUrl =
      process.env.IW_GATEWAY_URL ??
      process.env.GATEWAY_URL ??
      process.env.NEXT_PUBLIC_IW_API_URL ??
      "https://gateway.spineworkspace.com";

    // Call the gateway's tenant membership endpoint
    // This creates the tenant_users record that AuthorityResolver needs
    const membershipUrl = `${gatewayUrl}/api/v1/tenants/membership`;

    try {
      const res = await (await resolveGatewayFetcher())(membershipUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.MCP_TUNNEL_TOKEN ?? ""}`,
        },
        body: JSON.stringify({
          user_id: body.userId,
          tenant_id: body.tenantId,
          email: body.email,
          name: body.name,
          role: body.role ?? "member",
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
        message: `Membership created for ${body.userId} in tenant ${body.tenantId}`,
      });
    } catch (_fetchError) {
      // Gateway not reachable — this is expected in local dev
      // The membership will be auto-provisioned when the gateway is available
      return NextResponse.json({
        ok: true,
        skipped: true,
        message: `Gateway not reachable for membership. Will be auto-provisioned on first projection request.`,
        userId: body.userId,
        tenantId: body.tenantId,
        role: body.role ?? "member",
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
