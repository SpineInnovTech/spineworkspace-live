"use client";

import { useRef, useState } from "react";
import useSWR from "swr";
import type { PersonalHubSpotAuthorization } from "@spineworkspace/contracts";
import { Banner, Button, Panel, StatusPill } from "@spineworkspace/design-system";

import { PersonalHubSpotCompanyGrants } from "./personal-hubspot-company-grants";
import { SourcePanel } from "./source-panel";
import { useBoardSurface } from "@/lib/board-client";

const PERSONAL_HUBSPOT = "/api/v1/integration-manager/hubspot-authorization";
const PERSONAL_STATUS = {
  not_connected: "Authorization required",
  authorized: "Provider authorization confirmed",
  reauthorization_required: "Reauthorization required",
  disabled: "Disabled",
  unavailable: "Authorization could not be confirmed",
} as const;

async function readPersonalHubSpot(): Promise<PersonalHubSpotAuthorization> {
  const response = await fetch(PERSONAL_HUBSPOT, { cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error || "Personal HubSpot authorization is unavailable.");
  }
  return await response.json() as PersonalHubSpotAuthorization;
}

type ConnectMode = "workspace" | "personal";

export function IntegrationManager({ scope, canInspectSync, canConnect }: {
  scope: string;
  canInspectSync: boolean;
  canConnect: boolean;
}) {
  const catalog = useBoardSurface(canConnect ? "marketplace" : null, scope);
  const projections = useBoardSurface("integration-projections", scope);
  const references = useBoardSurface("connections", scope);
  const sync = useBoardSurface(canInspectSync ? "integration-sync" : null, scope);
  const personal = useSWR(canConnect ? ["personal-hubspot", scope] : null, readPersonalHubSpot, {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
  const [connectorId, setConnectorId] = useState("");
  const [connecting, setConnecting] = useState<ConnectMode | null>(null);
  const connectingRef = useRef(false);
  const [feedback, setFeedback] = useState<{ mode: ConnectMode; error?: string; notice?: string } | null>(null);

  const providers = !catalog.error && catalog.data?.state === "ready"
    ? catalog.data.rows.filter((provider) => provider.cells.method === "nango" &&
      provider.cells.status !== "disabled" && !/^hubspot(?:-marketing)?$/i.test(provider.id))
    : [];
  const selectedProvider = providers.some((provider) => provider.id === connectorId);

  async function connect(mode: ConnectMode) {
    if (!canConnect || connectingRef.current || (mode === "workspace" && !selectedProvider)) return;
    connectingRef.current = true;
    const isPersonal = mode === "personal";
    setFeedback(null);
    setConnecting(mode);
    try {
      const response = await fetch(isPersonal ? PERSONAL_HUBSPOT : "/api/v1/integration-manager/nango-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: isPersonal ? "{}" : JSON.stringify({ connectorId }),
        cache: "no-store",
      });
      const payload: unknown = await response.json();
      const record = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
      if (!response.ok || typeof record.token !== "string") {
        throw new Error(typeof record.error === "string" ? record.error : "Could not start provider authorization.");
      }

      const { default: Nango } = await import("@nangohq/frontend");
      const nango = new Nango();
      nango.openConnectUI({
        sessionToken: record.token,
        onEvent: async (event) => {
          if (event.type === "connect") {
            setFeedback({ mode, notice: isPersonal
              ? "Authorization returned from HubSpot. Refresh to check the broker's confirmation."
              : "Authorization completed. The connection will appear when its owner confirms and reports it." });
            if (isPersonal) await Promise.allSettled([personal.mutate()]);
            else await Promise.allSettled([projections.mutate(), references.mutate(), sync.mutate()]);
            connectingRef.current = false;
            setConnecting(null);
          } else if (event.type === "error") {
            setFeedback({ mode, error: "Provider authorization failed." });
            connectingRef.current = false;
            setConnecting(null);
          } else if (event.type === "close") {
            connectingRef.current = false;
            setConnecting(null);
          }
        },
      });
    } catch (error) {
      setFeedback({ mode, error: error instanceof Error ? error.message : "Could not start provider authorization." });
      connectingRef.current = false;
      setConnecting(null);
    }
  }

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Banner variant="info" title="Connection state has separate owners">
        Nango or a connected host holds authorization. The MarketplaceInstallation service holds governed connection references and reports whether each one is connected, executable, ingestible, and persistent. The two records are shown separately until the owner confirms a link between them.
      </Banner>

      <SourcePanel surfaceId="connections" title="Governed connections" scope={scope} />

      {canConnect ? (
        <Panel title="Personal HubSpot connection" description="Authorize your own HubSpot account for this workspace. Workspace sync and actions require separate grants."
          actions={<Button variant="outline" size="sm" disabled={personal.isValidating} onClick={() => void personal.mutate().catch(() => undefined)}>Refresh</Button>}
        >
          <div className="flex flex-wrap items-center gap-3">
            {personal.isLoading ? <span role="status" className="text-sm text-muted-foreground">Checking authorization…</span> : null}
            {personal.error ? <span role="alert" className="text-sm text-muted-foreground">{personal.error.message}</span> : null}
            {personal.data && !personal.error ? (
              <StatusPill tone={personal.data.state === "authorized" ? "success" : "neutral"}>
                {PERSONAL_STATUS[personal.data.state]}
              </StatusPill>
            ) : null}
            {!personal.error && personal.data?.state === "not_connected" ? (
              <Button onClick={() => void connect("personal")} disabled={Boolean(connecting)}>
                {connecting === "personal" ? "Opening HubSpot…" : "Authorize your HubSpot account"}
              </Button>
            ) : null}
          </div>
          {feedback?.mode === "personal" && feedback.error ? <p role="alert" className="mt-2 text-xs text-destructive">{feedback.error}</p> : null}
          {feedback?.mode === "personal" && feedback.notice ? <p role="status" className="mt-2 text-xs text-muted-foreground">{feedback.notice}</p> : null}
        </Panel>
      ) : null}

      {personal.data && !personal.error ? (
        <PersonalHubSpotCompanyGrants scope={scope} authorized={personal.data.state === "authorized"} />
      ) : null}

      {canConnect ? (
        <div id="connect-provider" className="scroll-mt-4">
          <Panel title="Connect a provider" description="Start Nango authorization for an OAuth provider in the Gateway catalog. A successful popup does not imply that a capability can run or data has landed.">
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex min-w-56 flex-col gap-1 text-xs font-medium" htmlFor="integration-provider">
                Provider
                <select
                  id="integration-provider"
                  value={connectorId}
                  onChange={(event) => setConnectorId(event.target.value)}
                  disabled={catalog.isLoading || providers.length === 0 || Boolean(connecting)}
                  className="h-9 rounded-md border border-border bg-background px-2 text-sm"
                >
                  <option value="">Choose a provider</option>
                  {providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>{provider.cells.connector ?? provider.id}</option>
                  ))}
                </select>
              </label>
              <Button onClick={() => void connect("workspace")} disabled={!selectedProvider || Boolean(connecting)}>
                {connecting === "workspace" ? "Connecting…" : "Connect with Nango"}
              </Button>
            </div>
            {catalog.error ? <p role="alert" className="mt-2 text-xs text-destructive">Provider catalog could not be read.</p> : null}
            {catalog.data && (catalog.data.state !== "ready" || providers.length === 0) ? <p className="mt-2 text-xs text-muted-foreground">{catalog.data.reason ?? "No Nango OAuth providers are available from the Gateway catalog."}</p> : null}
            {feedback?.mode === "workspace" && feedback.error ? <p role="alert" className="mt-2 text-xs text-destructive">{feedback.error}</p> : null}
            {feedback?.mode === "workspace" && feedback.notice ? <p role="status" className="mt-2 text-xs text-muted-foreground">{feedback.notice}</p> : null}
          </Panel>
        </div>
      ) : null}

      {canInspectSync ? <SourcePanel surfaceId="integration-sync" title="Sync activity" scope={scope} /> : null}
      <SourcePanel surfaceId="integration-projections" title="Provider authorization projections" scope={scope} />
    </div>
  );
}
