import { createSelectedTenantFetcher } from "@/lib/server/gateway-transport";
/**
 * Tenant spine provisioning — session-scoped only.
 *
 * POST /api/onboarding/provision-tenant
 *
 * Prefer POST /api/onboarding/start-workspace for new external users.
 * This route forwards to Gateway `POST /api/v1/onboarding/workspace`, which
 * creates tenant + tenant_spine_config from the authenticated principal —
 * never from a client-supplied tenantId.
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { gatewayOrigin } from "@/lib/marketplace/gateway-bff";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const next = workspaceEntryPath(request.nextUrl.searchParams.get("next"));

  const response = await createSelectedTenantFetcher(fetch)(`${gatewayOrigin()}/api/v1/onboarding/workspace`, {
    method: "POST",
    headers: {
      Authorization: bearer,
      "Content-Type": "application/json",
    },
    body: "{}",
    signal: AbortSignal.timeout(12_000),
  });

  const body = (await response.json().catch(() => null)) as {
    tenant_id?: string;
    created?: boolean;
    error?: string;
  } | null;

  if (!response.ok || !body?.tenant_id) {
    return NextResponse.json(
      { ok: false, error: body?.error || "workspace_not_started", next },
      { status: response.status || 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    tenantId: body.tenant_id,
    created: body.created ?? response.status === 201,
    message: `Tenant ${body.tenant_id} provisioned in gateway`,
    next,
  });
}
