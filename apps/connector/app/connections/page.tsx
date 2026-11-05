import { headers } from "next/headers";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

import { ConnectorSubpage } from "../../components/subpage";
import { ConnectionFactsLegend, ConnectionFactsStrip } from "../../components/connection-facts";
import { RevokeConnection } from "../../components/revoke-connection";
import { StateNotice } from "../../components/state-notice";
import { fetchConnections, resolveIdentity } from "../../lib/server/marketplace";

export const dynamic = "force-dynamic";

const KIND_LABEL: Record<string, string> = {
  managed: "Managed",
  own: "Own connector",
};

function FactSummary({ connections }: { connections: ConnectorConnection[] }) {
  const counts = {
    connected: connections.filter((c) => c.facts.connected.state === "yes").length,
    executable: connections.filter((c) => c.facts.executable.state === "yes").length,
    ingestible: connections.filter((c) => c.facts.ingestible.state === "yes").length,
    persistent: connections.filter((c) => c.facts.persistent.state === "yes").length,
  };

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {(
        [
          ["Connected", counts.connected],
          ["Executable", counts.executable],
          ["Ingestible", counts.ingestible],
          ["Persistent", counts.persistent],
        ] as const
      ).map(([label, value]) => (
        <div key={label} className="rounded-lg border border-border bg-card px-3 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
            {value}
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              / {connections.length}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ConnectionCard({ connection }: { connection: ConnectorConnection }) {
  const enabledRoutes = connection.capabilityRoutes.filter((r) => r.enabled).length;
  const activeGrants = connection.grants.filter((g) => g.status === "active").length;
  const activeConsumers = connection.consumers.filter((c) => c.status === "active").length;
  const revoked = connection.authorizationStatus === "revoked";

  return (
    <article className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">{connection.displayName}</h3>
            <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {KIND_LABEL[connection.kind] ?? connection.kind}
            </span>
            <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {connection.transport}
            </span>
            {revoked ? (
              <span className="rounded border border-destructive/40 bg-destructive/10 px-1.5 py-0.5 text-[11px] font-semibold text-destructive">
                Revoked
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {connection.provider} · owner {connection.owner.actorId} ({connection.owner.kind}) ·
            provenance {connection.provenance.source}
            {connection.provenance.installationId
              ? ` · installation ${connection.provenance.installationId}`
              : ""}
          </p>
        </div>
        <div className="text-right text-[11px] text-muted-foreground">
          <p>health: {connection.health}</p>
          <p>authorization: {connection.authorizationStatus}</p>
        </div>
      </div>

      <div className="mt-3">
        <ConnectionFactsStrip facts={connection.facts} />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-muted-foreground">Grants</dt>
          <dd className="font-medium text-foreground">
            {activeGrants} active / {connection.grants.length}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Capability routes</dt>
          <dd className="font-medium text-foreground">
            {enabledRoutes} enabled / {connection.capabilityRoutes.length}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Consumers</dt>
          <dd className="font-medium text-foreground">
            {activeConsumers} active / {connection.consumers.length}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Scopes</dt>
          <dd className="font-medium text-foreground">{connection.grantedScopes.length} granted</dd>
        </div>
      </dl>

      {connection.grantedScopes.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Granted scopes">
          {connection.grantedScopes.map((scope) => (
            <li
              key={scope}
              className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] text-primary"
            >
              {scope}
            </li>
          ))}
        </ul>
      ) : null}

      {connection.consumers.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Authorized consumers">
          {connection.consumers.map((consumer) => (
            <li
              key={consumer.consumerId}
              className={`rounded border px-1.5 py-0.5 text-[11px] ${
                consumer.status === "active"
                  ? "border-border bg-muted text-muted-foreground"
                  : "border-destructive/30 bg-destructive/10 text-destructive line-through"
              }`}
            >
              {consumer.label} · {consumer.kind}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-3 border-t border-border pt-3">
        <RevokeConnection
          connectionId={connection.connectionId}
          displayName={connection.displayName}
          disabled={revoked}
        />
      </div>
    </article>
  );
}

export default async function ConnectionsPage() {
  const requestHeaders = await headers();
  const identity = resolveIdentity(requestHeaders);

  if (!identity) {
    return (
      <ConnectorSubpage
        active="connections"
        title="Connections"
        description="Connections owned by your workspace, with the four independent facts that decide what they can actually do."
      >
        <StateNotice
          kind="unauthenticated"
          title="No verified session"
          reason="This surface reads connection state for a specific tenant and actor. Open it from the platform shell so the verified session headers are present. No sample connections are shown."
        />
      </ConnectorSubpage>
    );
  }

  const result = await fetchConnections(identity);

  return (
    <ConnectorSubpage
      active="connections"
      title="Connections"
      description="Connections owned by your workspace, with the four independent facts that decide what they can actually do."
    >
      {identity.developmentOverride ? (
        <StateNotice
          kind="not-configured"
          title="Development identity override active"
          reason={`Reading as tenant ${identity.tenantId} / actor ${identity.actorId} from local environment configuration. This override is refused in production.`}
        />
      ) : null}

      {result.status === "not-configured" ? (
        <StateNotice kind="not-configured" title="Marketplace service not configured" reason={result.reason} />
      ) : null}

      {result.status === "unavailable" ? (
        <StateNotice
          kind="unavailable"
          title="Connection state could not be read"
          reason={`${result.reason}. Nothing is shown rather than a stale or invented list.`}
        />
      ) : null}

      {result.status === "ok" ? (
        result.data.length === 0 ? (
          <StateNotice
            kind="not-configured"
            title="No connections yet"
            reason="This tenant has no connector connections. Connect one from the marketplace to create a real authorization, grant, and capability route."
          />
        ) : (
          <>
            <FactSummary connections={result.data} />
            <section aria-label="What the four facts mean">
              <h2 className="mb-2 text-sm font-semibold text-foreground">
                Four independent facts, not one status
              </h2>
              <ConnectionFactsLegend />
            </section>
            <section aria-label="Connections" className="flex flex-col gap-4">
              {result.data.map((connection) => (
                <ConnectionCard key={connection.connectionId} connection={connection} />
              ))}
            </section>
          </>
        )
      ) : null}
    </ConnectorSubpage>
  );
}
