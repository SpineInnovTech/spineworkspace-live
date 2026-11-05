"use client";

import { useState } from "react";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

import { ConnectionCard } from "./connection-card";
import { ConnectionFactsLegend } from "./connection-facts";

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

/**
 * The connected tray.
 *
 * Holds the connection list so the summary counts and the cards read from one
 * authoritative array: a revocation updates both at once instead of leaving a
 * stale count above a revoked card.
 */
export function ConnectionsBoard({ initial }: { initial: ConnectorConnection[] }) {
  const [connections, setConnections] = useState(initial);

  return (
    <>
      <FactSummary connections={connections} />
      <section aria-label="What the four facts mean">
        <h2 className="mb-2 text-sm font-semibold text-foreground">
          Four independent facts, not one status
        </h2>
        <ConnectionFactsLegend />
      </section>
      <section aria-label="Connections" className="flex flex-col gap-4">
        {connections.map((connection) => (
          <ConnectionCard
            key={connection.connectionId}
            connection={connection}
            onRevoked={(next) =>
              setConnections((prev) =>
                prev.map((c) => (c.connectionId === next.connectionId ? next : c)),
              )
            }
          />
        ))}
      </section>
    </>
  );
}
