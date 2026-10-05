import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { InstallationChannel } from "@spineworkspace/contracts";
import { spineStore } from "@/lib/spine/spine-store.server";
import { gatewayFetchJson, requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";

const PLUGIN_CHANNELS = new Set<InstallationChannel>([
  "chatgpt",
  "claude",
  "perplexity",
  "cloud",
  "github",
  "notion",
  "coda",
  "mcp-directory",
]);

function installationOnboardingPath(channel: string, installationId: string): string {
  return `/onboarding/welcome?source=marketplace&channel=${encodeURIComponent(channel)}&installation=${encodeURIComponent(installationId)}`;
}

export async function handleMarketplaceActivatePost(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request, { provisionWorkspaceIfMissing: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const tenantId = auth.tenantId;
  const body = (await request.json().catch(() => ({}))) as {
    appId?: string;
    connectorId?: string;
    channel?: InstallationChannel;
    externalInstallationId?: string;
    externalTeamId?: string;
    requestedScopes?: string[];
    returnUrl?: string;
  };

  if (body.channel && PLUGIN_CHANNELS.has(body.channel)) {
    if (!body.externalInstallationId || !body.returnUrl) {
      return NextResponse.json(
        { error: "channel installs require externalInstallationId and returnUrl" },
        { status: 400 }
      );
    }
    const started = await gatewayFetchJson<{
      installationId?: string;
      installationAttemptId: string;
      nextStep: string;
      continueUrl: string;
    }>(auth.bearer, tenantId, "/api/v1/marketplace/installations", {
      method: "POST",
      body: JSON.stringify({
        channel: body.channel,
        externalInstallationId: body.externalInstallationId,
        externalTeamId: body.externalTeamId,
        requestedScopes: body.requestedScopes ?? [],
        returnUrl: body.returnUrl,
      }),
    });

    if (!started.ok) {
      return NextResponse.json({ error: started.error }, { status: started.status });
    }

    const installationId = started.data.installationId ?? started.data.installationAttemptId;
    return NextResponse.json(
      {
        ...started.data,
        tenantId,
        next: installationOnboardingPath(body.channel, installationId),
      },
      { status: started.status }
    );
  }

  if (body.appId) {
    const result = await spineStore.activateApp({
      tenantSlug: tenantId,
      appId: body.appId,
      actorId: auth.actorId,
    });
    return NextResponse.json({
      ...result,
      tenantId,
      next: result.onboardingTriggered
        ? `/onboarding/welcome?source=marketplace&app=${encodeURIComponent(result.appId)}`
        : "/workspace",
    });
  }

  if (body.connectorId) {
    const existing = await gatewayFetchJson<{
      status?: string;
      connection_id?: string;
      origin?: string;
      reuse?: boolean;
    }>(auth.bearer, tenantId, `/api/v1/integrations/${encodeURIComponent(body.connectorId)}`, {
      method: "GET",
    });
    if (
      existing.ok &&
      (existing.data.status === "connected" ||
        existing.data.status === "active" ||
        existing.data.reuse === true)
    ) {
      return NextResponse.json({
        reused: true,
        tenantId,
        connection: {
          id: existing.data.connection_id ?? body.connectorId,
          provider: body.connectorId,
          status: existing.data.status ?? "connected",
          origin: existing.data.origin,
        },
        resolution_path: "iw_spine_continuity",
        next: "/workspace",
      });
    }

    const connection = await spineStore.activateConnector({
      tenantSlug: tenantId,
      connectorId: body.connectorId,
      actorId: auth.actorId,
    });
    return NextResponse.json({ connection, tenantId });
  }

  return NextResponse.json({ error: "appId, connectorId, or channel required" }, { status: 400 });
}
