import { NextRequest, NextResponse } from "next/server";
import type { InstallationChannel } from "@spineworkspace/contracts";
import {
  gatewayFetchJson,
  requireMarketplaceBffAuth,
} from "@/lib/marketplace/gateway-bff";

export const runtime = "nodejs";

/**
 * POST — start a governed marketplace / plugin installation (state machine entry).
 * Tenant is session-scoped; body must not carry tenantSlug.
 */
export async function POST(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request, { provisionWorkspaceIfMissing: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => ({}))) as {
    channel?: InstallationChannel;
    externalInstallationId?: string;
    externalTeamId?: string;
    requestedScopes?: string[];
    returnUrl?: string;
  };

  if (!body.channel || !body.externalInstallationId || !body.returnUrl) {
    return NextResponse.json(
      { error: "channel, externalInstallationId, and returnUrl are required" },
      { status: 400 }
    );
  }

  const result = await gatewayFetchJson(auth.bearer, auth.tenantId, "/api/v1/marketplace/installations", {
    method: "POST",
    body: JSON.stringify({
      channel: body.channel,
      externalInstallationId: body.externalInstallationId,
      externalTeamId: body.externalTeamId,
      requestedScopes: body.requestedScopes ?? [],
      returnUrl: body.returnUrl,
    }),
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ...((result.data as Record<string, unknown> | undefined) ?? {}), tenantId: auth.tenantId }, { status: result.status });
}
