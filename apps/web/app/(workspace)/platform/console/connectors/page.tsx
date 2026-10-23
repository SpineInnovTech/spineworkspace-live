"use client";

import { useEffect, useState } from "react";
import { getConnectors } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { ConnectionInstance } from "@/app/(workspace)/platform/console/_lib/types";

function ConnectionBadge({ status }: { status: ConnectionInstance["status"] }) {
  const isConnected = status === "connected";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        isConnected
          ? "bg-[var(--iw-success-soft)] text-[var(--iw-success)]"
          : "bg-[var(--iw-warning-soft)] text-[var(--iw-warning)]"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? "bg-[var(--iw-success)]" : "bg-[var(--iw-warning)]"}`} />
      {status}
    </span>
  );
}

export default function ConnectorsPage() {
  const [connections, setConnections] = useState<ConnectionInstance[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getConnectors().then((c) => {
      setConnections(c);
      setLoading(false);
    }).catch((cause: unknown) => { setError(cause instanceof Error ? cause.message : "Console service unavailable."); setLoading(false); });
  }, []);

  return (
    <div className="flex min-h-full bg-[var(--iw-bg-primary)]">
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {error && <p role="alert" className="m-6 rounded border p-4">{error}</p>}
          <div className="page-container max-w-7xl">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                  Connected Ecosystem
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Connector Registry & Instances
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Single source of truth for active provider connections, shared across apps without credential duplication
                </p>
              </div>
            </div>

            {/* Connectors Table */}
            <div className="mt-8 border border-[var(--iw-border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Provider</th>
                    <th className="table-cell text-left">Tenant</th>
                    <th className="table-cell text-left">Connection State</th>
                    <th className="table-cell text-left">Health</th>
                    <th className="table-cell text-left">Last Sync</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-[var(--iw-text-muted)]">
                        Loading shared connection instances...
                      </td>
                    </tr>
                  ) : connections.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-[var(--iw-text-muted)]">
                        No shared connections configured. Connect providers via apps/platform on port 3002.
                      </td>
                    </tr>
                  ) : (
                    connections.map((conn) => (
                      <tr key={conn.id} className="table-row">
                        <td className="table-cell font-semibold text-[var(--iw-text-primary)]">
                          {conn.connectorName}
                        </td>
                        <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                          {conn.tenantName || conn.tenantId || "—"}
                        </td>
                        <td className="table-cell">
                          <ConnectionBadge status={conn.status} />
                        </td>
                        <td className="table-cell font-mono text-xs uppercase">
                          <span
                            className={
                              conn.health === "healthy"
                                ? "text-[var(--iw-success)]"
                                : conn.health === "unhealthy"
                                  ? "text-[var(--iw-danger)]"
                                  : "text-[var(--iw-warning)]"
                            }
                          >
                            {conn.health}
                          </span>
                        </td>
                        <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                          {conn.lastSync || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
