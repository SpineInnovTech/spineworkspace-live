"use client";

import { useEffect, useState } from "react";
import { getMcpServers } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { McpServer } from "@/app/(workspace)/platform/console/_lib/types";

function HealthBadge({ health }: { health?: McpServer["health"] }) {
  if (!health) return <span className="text-[var(--iw-text-muted)]">—</span>;
  const isHealthy = health === "healthy";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        isHealthy
          ? "bg-[var(--iw-success-soft)] text-[var(--iw-success)]"
          : "bg-[var(--iw-warning-soft)] text-[var(--iw-warning)]"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isHealthy ? "bg-[var(--iw-success)]" : "bg-[var(--iw-warning)]"}`} />
      {health}
    </span>
  );
}

export default function McpServersPage() {
  const [servers, setServers] = useState<McpServer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMcpServers().then((s) => {
      setServers(s);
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
                  MCP Network Governance
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Spine Network MCP Servers
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Servers returned by the platform MCP pool for this account. Tool counts appear only when the pool reports them.
                </p>
              </div>
            </div>

            {/* MCP Servers Table */}
            <div className="mt-8 border border-[var(--iw-border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Server Name / Host</th>
                    <th className="table-cell text-left">Type</th>
                    <th className="table-cell text-center">Semantic Tools</th>
                    <th className="table-cell text-center">Active Sessions</th>
                    <th className="table-cell text-left">Health</th>
                    <th className="table-cell text-left">Version</th>
                    <th className="table-cell text-left">Last Heartbeat</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--iw-text-muted)]">
                        Connecting to MCP network...
                      </td>
                    </tr>
                  ) : servers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--iw-text-muted)]">
                        No MCP servers or tools exposed. Ensure apps/platform (port 3002) is running.
                      </td>
                    </tr>
                  ) : (
                    servers.map((server) => (
                      <tr key={server.id} className="table-row">
                        <td className="table-cell font-semibold text-[var(--iw-text-primary)]">
                          {server.name}
                        </td>
                        <td className="table-cell font-mono text-xs uppercase text-[var(--iw-text-secondary)]">
                          {server.type || "—"}
                        </td>
                        <td className="table-cell text-center font-mono text-sm font-semibold text-[var(--iw-primary)]">
                          {server.toolCount !== undefined ? server.toolCount : "—"}
                        </td>
                        <td className="table-cell text-center font-mono text-sm text-[var(--iw-text-muted)]">
                          {server.activeConnections !== undefined ? server.activeConnections : "—"}
                        </td>
                        <td className="table-cell">
                          <HealthBadge health={server.health} />
                        </td>
                        <td className="table-cell font-mono text-xs text-[var(--iw-text-muted)]">
                          {server.version ? `v${server.version}` : "—"}
                        </td>
                        <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                          {server.lastHeartbeat || "—"}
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
