"use client";

import { useState } from "react";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

import { ConnectionFactsStrip } from "./connection-facts";
import { RevokeConnection } from "./revoke-connection";

const KIND_LABEL: Record<string, string> = {
  managed: "Managed",
  own: "Own connector",
};

/**
 * One connection, with the four facts it actually has.
 *
 * The card renders from the connection the board holds, so a revocation
 * replaces the facts with the authoritative post-revoke values the service
 * returned. A stale "Connected: Yes" next to a revocation receipt would be a
 * lie about state.
 */
export function ConnectionCard({
  connection,
  onRevoked,
}: {
  connection: ConnectorConnection;
  onRevoked: (next: ConnectorConnection, idempotent: boolean) => void;
}) {
  const [receipt, setReceipt] = useState<{ idempotent: boolean } | null>(null);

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
        {receipt ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <p className="font-semibold">
              {receipt.idempotent ? "Already revoked" : "Revoked"} — {connection.displayName}
            </p>
            <p className="mt-1 leading-5">
              Connected: {connection.facts.connected.state}. Executable:{" "}
              {connection.facts.executable.state}. Grants and capability routes were withdrawn and a
              projection invalidation was queued.
            </p>
          </div>
        ) : (
          <RevokeConnection
            connectionId={connection.connectionId}
            displayName={connection.displayName}
            disabled={revoked}
            onRevoked={(next, idempotent) => {
              setReceipt({ idempotent });
              onRevoked(next, idempotent);
            }}
          />
        )}
      </div>
    </article>
  );
}
