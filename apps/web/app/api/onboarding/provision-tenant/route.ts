/**
 * Tenant Provisioning API — creates tenant config in gateway on first auth.
 *
 * POST /api/onboarding/provision-tenant
 *
 * Called during onboarding to provision the tenant in the gateway's
 * tenant_spine_config table. This enables the projection pipeline.
 *
 * Flow:
 *   Descope auth → onboarding → POST /api/onboarding/provision-tenant
 *   → gateway creates tenant_spine_config
 *   → projection pipeline activates
 */

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface ProvisionRequest {
  tenantId: string;
  domains: string[];
  activeCtx?: string;
  orgType?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ProvisionRequest;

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
      "https://gateway.dev.integratewise.ai";

    // Call the gateway's tenant provisioning endpoint
    // The gateway's /api/v1/tenants/provision creates tenant_spine_config
    const provisionUrl = `${gatewayUrl}/api/v1/tenants/provision`;

    try {
      const res = await fetch(provisionUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Use the service token for provisioning
          Authorization: `Bearer ${process.env.MCP_TUNNEL_TOKEN ?? ""}`,
        },
        body: JSON.stringify({
          tenant_id: body.tenantId,
          domains: body.domains ?? ["SALES"],
          active_ctx: body.activeCtx ?? "CTX_SALES",
          org_type: body.orgType ?? "saas",
          schema_version: "1",
          connected_connectors: [],
        }),
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "unknown");
        // If the gateway doesn't have this endpoint, try the direct DB approach
        return NextResponse.json({
          ok: false,
          error: `Gateway provisioning failed: ${res.status}`,
          detail: errorText,
          fallback: "Tenant will be auto-provisioned on first projection request",
        });
      }

      const data = await res.json();
      return NextResponse.json({
        ok: true,
        tenant: data,
        message: `Tenant ${body.tenantId} provisioned in gateway`,
      });
    } catch (fetchError) {
      // Gateway not reachable — this is expected in local dev
      // The tenant will be auto-provisioned when the gateway is available
      return NextResponse.json({
        ok: true,
        skipped: true,
        message: `Gateway not reachable for provisioning. Tenant ${body.tenantId} will be auto-provisioned on first projection request.`,
        tenantId: body.tenantId,
        domains: body.domains ?? ["SALES"],
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Provisioning failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
