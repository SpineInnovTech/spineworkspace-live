"use client";

import { useState } from "react";
import { Banner, Button, Panel, StatusPill } from "@spineworkspace/design-system";

import { useBoardSurface, type BoardApiError } from "@/lib/board-client";
import {
  AsOfStamp,
  SurfaceSkeleton,
  SurfaceStateNotice,
  SurfaceTable,
  stateLabel,
  stateTone,
} from "@/components/board/board-states";

function SourcePanel({ surfaceId, title, scope }: { surfaceId: string; title: string; scope: string }) {
  const { data, error, isLoading, mutate } = useBoardSurface(surfaceId, scope);
  const apiError = error as BoardApiError | undefined;

  return (
    <Panel
      title={title}
      description={data?.description}
      actions={
        <Button variant="outline" size="sm" onClick={() => void mutate()} disabled={isLoading}>
          Refresh
        </Button>
      }
    >
      <div className="space-y-3">
        {apiError ? (
          <Banner variant={apiError.status === 403 ? "destructive" : "warning"} title={apiError.status === 401 ? "Session expired" : apiError.status === 403 ? "Denied" : "Source unavailable"}>
            {apiError.message}
          </Banner>
        ) : null}
        {isLoading && !data ? <SurfaceSkeleton rows={2} /> : null}
        {data && !apiError ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusPill tone={stateTone(data.state)}>{stateLabel(data.state)}</StatusPill>
                <span className="text-xs text-muted-foreground">{data.source}</span>
              </div>
              <AsOfStamp value={data.asOf} />
            </div>
            <SurfaceStateNotice surface={data} />
            <SurfaceTable surface={data} />
          </>
        ) : null}
      </div>
    </Panel>
  );
}

export function IntegrationManager({ scope, canInspectSync }: { scope: string; canInspectSync: boolean }) {
  const catalog = useBoardSurface("marketplace", scope);
  const projections = useBoardSurface("integration-projections", scope);
  const references = useBoardSurface("connections", scope);
  const sync = useBoardSurface(canInspectSync ? "integration-sync" : null, scope);
  const [connectorId, setConnectorId] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [connectNotice, setConnectNotice] = useState<string | null>(null);

  const providers = catalog.data?.state === "ready"
    ? catalog.data.rows.filter((provider) => provider.cells.method === "nango" && provider.cells.status !== "disabled")
    : [];

  async function connect() {
    if (!connectorId || connecting) return;
    setConnectError(null);
    setConnectNotice(null);
    setConnecting(true);
    try {
      const response = await fetch("/api/v1/integration-manager/nango-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ connectorId }),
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
            setConnectNotice("Authorization completed. The connection will appear when its owner confirms and reports it.");
            await Promise.allSettled([projections.mutate(), references.mutate(), sync.mutate()]);
            setConnecting(false);
          } else if (event.type === "error") {
            setConnectError(event.payload.errorMessage || "Provider authorization failed.");
            setConnecting(false);
          } else if (event.type === "close") {
            setConnecting(false);
          }
        },
      });
    } catch (error) {
      setConnectError(error instanceof Error ? error.message : "Could not start provider authorization.");
      setConnecting(false);
    }
  }

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Banner variant="info" title="Connection state has separate owners">
        Nango or a connected host holds authorization. The MarketplaceInstallation service holds governed connection references and reports whether each one is connected, executable, ingestible, and persistent. The two records are shown separately until the owner confirms a link between them.
      </Banner>

      <Panel title="Connect a provider" description="Start Nango authorization for an OAuth provider in the Gateway catalog. A successful popup does not imply that a capability can run or data has landed.">
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-56 flex-col gap-1 text-xs font-medium" htmlFor="integration-provider">
            Provider
            <select
              id="integration-provider"
              value={connectorId}
              onChange={(event) => setConnectorId(event.target.value)}
              disabled={catalog.isLoading || providers.length === 0 || connecting}
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            >
              <option value="">Choose a provider</option>
              {providers.map((provider) => (
                <option key={provider.id} value={provider.id}>{provider.cells.connector ?? provider.id}</option>
              ))}
            </select>
          </label>
          <Button onClick={() => void connect()} disabled={!connectorId || connecting}>
            {connecting ? "Connecting…" : "Connect with Nango"}
          </Button>
        </div>
        {catalog.error ? <p role="alert" className="mt-2 text-xs text-destructive">Provider catalog could not be read.</p> : null}
        {catalog.data && (catalog.data.state !== "ready" || providers.length === 0) ? <p className="mt-2 text-xs text-muted-foreground">{catalog.data.reason ?? "No Nango OAuth providers are available from the Gateway catalog."}</p> : null}
        {connectError ? <p role="alert" className="mt-2 text-xs text-destructive">{connectError}</p> : null}
        {connectNotice ? <p role="status" className="mt-2 text-xs text-muted-foreground">{connectNotice}</p> : null}
      </Panel>

      {canInspectSync ? <SourcePanel surfaceId="integration-sync" title="Sync activity" scope={scope} /> : null}
      <SourcePanel surfaceId="integration-projections" title="Provider authorization projections" scope={scope} />
      <SourcePanel surfaceId="connections" title="Governed connection references" scope={scope} />
    </div>
  );
}
