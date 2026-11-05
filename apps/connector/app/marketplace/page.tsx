import { headers } from "next/headers";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

import { ConnectorSubpage } from "../../components/subpage";
import { ConnectConnector } from "../../components/connect-connector";
import { StateNotice } from "../../components/state-notice";
import {
  fetchCatalog,
  fetchConnections,
  resolveIdentity,
  type CatalogEntry,
} from "../../lib/server/marketplace";

export const dynamic = "force-dynamic";

function connectionsByProvider(connections: ConnectorConnection[]) {
  const map = new Map<string, ConnectorConnection[]>();
  for (const connection of connections) {
    const list = map.get(connection.provider) ?? [];
    list.push(connection);
    map.set(connection.provider, list);
  }
  return map;
}

function CatalogCard({
  entry,
  connections,
  workspaceId,
}: {
  entry: CatalogEntry;
  connections: ConnectorConnection[];
  workspaceId?: string;
}) {
  const active = connections.filter((c) => c.authorizationStatus !== "revoked");
  const executable = active.filter((c) => c.facts.executable.state === "yes");

  return (
    <article className="flex flex-col rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">{entry.name}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {entry.category}
            {entry.authType ? ` · ${entry.authType}` : ""}
          </p>
        </div>
        {active.length > 0 ? (
          <span className="shrink-0 rounded border border-success/40 bg-success/10 px-1.5 py-0.5 text-[11px] font-semibold text-success">
            {active.length} connected
          </span>
        ) : (
          <span className="shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            Available
          </span>
        )}
      </div>

      {entry.departments?.length ? (
        <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
          {entry.departments.slice(0, 3).join(" · ")}
        </p>
      ) : null}

      {active.length > 0 ? (
        <ul className="mt-2 flex flex-col gap-1 text-[11px] text-muted-foreground">
          {active.map((connection) => (
            <li key={connection.connectionId} className="flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  connection.facts.executable.state === "yes" ? "bg-success" : "bg-warning"
                }`}
                aria-hidden
              />
              {connection.displayName} —{" "}
              {connection.facts.executable.state === "yes"
                ? "executable"
                : "connected, not executable"}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-3 flex-1" />

      <div className="border-t border-border pt-3">
        {workspaceId ? (
          <ConnectConnector
            provider={entry.id}
            providerName={entry.name}
            authType={entry.authType}
            workspaceId={workspaceId}
            alreadyConnected={active.length > 0}
          />
        ) : (
          <p className="text-[11px] leading-4 text-muted-foreground">
            Connecting requires a workspace scope. Open this surface from the platform shell.
          </p>
        )}
        {executable.length > 0 ? (
          <p className="mt-2 text-[11px] text-muted-foreground">
            {executable.length} connection{executable.length === 1 ? "" : "s"} can execute
            capabilities.
          </p>
        ) : null}
      </div>
    </article>
  );
}

export default async function MarketplacePage() {
  const requestHeaders = await headers();
  const identity = resolveIdentity(requestHeaders);

  if (!identity) {
    return (
      <ConnectorSubpage
        active="marketplace"
        title="Marketplace"
        description="Managed connectors and your own connectors. Browsing is public; connecting requires a verified session."
      >
        <StateNotice
          kind="unauthenticated"
          title="No verified session"
          reason="The catalog and connection state are read for a specific tenant. Open this surface from the platform shell so the verified session headers are present."
        />
      </ConnectorSubpage>
    );
  }

  const [catalogResult, connectionsResult] = await Promise.all([
    fetchCatalog(identity),
    fetchConnections(identity),
  ]);

  const connections = connectionsResult.status === "ok" ? connectionsResult.data : [];
  const byProvider = connectionsByProvider(connections);

  return (
    <ConnectorSubpage
      active="marketplace"
      title="Marketplace"
      description="Managed connectors and your own connectors. Connecting creates a real authorization, grant, and capability route — installation alone is not execution authority."
    >
      {identity.developmentOverride ? (
        <StateNotice
          kind="not-configured"
          title="Development identity override active"
          reason={`Reading as tenant ${identity.tenantId} / actor ${identity.actorId} from local environment configuration. This override is refused in production.`}
        />
      ) : null}

      {catalogResult.status === "not-configured" ? (
        <StateNotice kind="not-configured" title="Catalog not configured" reason={catalogResult.reason} />
      ) : null}

      {catalogResult.status === "unavailable" ? (
        <StateNotice
          kind="unavailable"
          title="Catalog could not be read"
          reason={`${catalogResult.reason}. No placeholder catalog is shown.`}
        />
      ) : null}

      {connectionsResult.status === "unavailable" ? (
        <StateNotice
          kind="unavailable"
          title="Connection state could not be read"
          reason={`${connectionsResult.reason}. Connect actions are still available, but existing connections are not shown.`}
        />
      ) : null}

      {catalogResult.status === "ok" ? (
        catalogResult.data.length === 0 ? (
          <StateNotice
            kind="not-configured"
            title="Catalog is empty"
            reason="The Gateway returned no connector catalog entries for this tenant."
          />
        ) : (
          <section aria-label="Connector catalog" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {catalogResult.data.map((entry) => (
              <CatalogCard
                key={entry.id}
                entry={entry}
                connections={byProvider.get(entry.id) ?? []}
                workspaceId={identity.workspaceId}
              />
            ))}
          </section>
        )
      ) : null}
    </ConnectorSubpage>
  );
}
