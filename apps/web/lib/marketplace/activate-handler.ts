import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { InstallationChannel } from "@spineworkspace/contracts";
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

function installationRequired() {
  return NextResponse.json(
    {
      error: "governed_installation_required",
      message: "Start an installation with its channel, external installation ID, and return URL. A catalog entry alone does not authorize a connection.",
    },
    { status: 409 }
  );
}

export async function handleMarketplaceActivatePost(request: NextRequest) {
  // A refused actor lookup is terminal. Workspace setup is a separate flow;
  // activation must not retry it to manufacture an actor after a denial.
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const tenantId = auth.tenantId;
  const parsed = await request.json().catch(() => null);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const body = parsed as {
    appId?: string;
    connectorId?: string;
    channel?: InstallationChannel;
    externalInstallationId?: string;
    externalTeamId?: string;
    requestedScopes?: string[];
    returnUrl?: string;
  };

  if (body.channel !== undefined) {
    if (!PLUGIN_CHANNELS.has(body.channel)) {
      return NextResponse.json({ error: "unsupported_installation_channel" }, { status: 400 });
    }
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

    const receipt = started.data;
    const installationId = receipt?.installationId ?? receipt?.installationAttemptId;
    if (typeof installationId !== "string" || !installationId.trim() ||
        typeof receipt?.nextStep !== "string" || !receipt.nextStep.trim() ||
        typeof receipt?.continueUrl !== "string" || !receipt.continueUrl.trim()) {
      return NextResponse.json({ error: "invalid_installation_response" }, { status: 502 });
    }
    return NextResponse.json(
      {
        ...receipt,
        tenantId,
        next: installationOnboardingPath(body.channel, installationId),
      },
      { status: started.status }
    );
  }

  if (typeof body.appId === "string" && body.appId.trim()) {
    // Catalog metadata cannot supply consent or a host's installation identity.
    // Never replace the governed installer with generic Spine connection CRUD.
    return installationRequired();
  }

  if (typeof body.connectorId === "string" && body.connectorId.trim()) {
    const existing = await gatewayFetchJson<{
      status?: string;
      connection_id?: string;
      origin?: string;
    }>(auth.bearer, tenantId, `/api/v1/integrations/${encodeURIComponent(body.connectorId)}`, {
      method: "GET",
    });
    if (!existing.ok) {
      // This includes authorization denials and service failures. Neither is
      // permission to retry under an internal key or another connection path.
      return NextResponse.json({ error: existing.error }, { status: existing.status });
    }
    if (
      typeof existing.data?.connection_id === "string" && existing.data.connection_id.trim() &&
      (existing.data.status === "connected" || existing.data.status === "active")
    ) {
      return NextResponse.json({
        reused: true,
        activationPerformed: false,
        message: "An existing connection is recorded. Each capability request still requires authorization.",
        tenantId,
        connection: {
          id: existing.data.connection_id,
          provider: body.connectorId,
          status: existing.data.status,
          origin: existing.data.origin,
        },
        next: "/workspace",
      });
    }

    return installationRequired();
  }

  return NextResponse.json({ error: "appId, connectorId, or channel required" }, { status: 400 });
}
