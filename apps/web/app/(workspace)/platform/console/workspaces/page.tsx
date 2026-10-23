"use client";

import { useEffect, useState } from "react";
import { getWorkspaces } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { WorkspaceItem } from "@/app/(workspace)/platform/console/_lib/types";

function StatusBadge({ status }: { status?: WorkspaceItem["status"] }) {
  if (!status) return <span className="text-[var(--iw-text-muted)]">—</span>;
  const isLive = status === "active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        isLive
          ? "bg-[var(--iw-success-soft)] text-[var(--iw-success)]"
          : "bg-[var(--iw-bg-sunken)] text-[var(--iw-text-muted)]"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-[var(--iw-success)]" : "bg-[var(--iw-text-muted)]"}`} />
      {status}
    </span>
  );
}

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWorkspaces().then((ws) => {
      setWorkspaces(ws);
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
                  Tenant Management
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Workspaces
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Isolated workspace environments, profile assignments, and connected capability bindings
                </p>
              </div>
            </div>

            {/* Workspaces Table */}
            <div className="mt-8 border border-[var(--iw-border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Workspace</th>
                    <th className="table-cell text-left">Tenant ID</th>
                    <th className="table-cell text-left">Profile</th>
                    <th className="table-cell text-center">Connected Connectors</th>
                    <th className="table-cell text-left">Status</th>
                    <th className="table-cell text-left">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[var(--iw-text-muted)]">
                        Loading workspaces...
                      </td>
                    </tr>
                  ) : workspaces.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[var(--iw-text-muted)]">
                        No active workspaces discovered. Ensure the connected service discovery is operational.
                      </td>
                    </tr>
                  ) : (
                    workspaces.map((ws) => (
                      <tr key={ws.id} className="table-row">
                        <td className="table-cell font-semibold text-[var(--iw-text-primary)]">
                          {ws.name || ws.id}
                        </td>
                        <td className="table-cell font-mono text-xs text-[var(--iw-text-muted)]">
                          {ws.tenantId || "—"}
                        </td>
                        <td className="table-cell font-mono text-xs text-[var(--iw-primary)]">
                          {ws.profile || "—"}
                        </td>
                        <td className="table-cell text-center font-mono text-sm text-[var(--iw-text-muted)]">
                          {ws.connectedConnectors !== undefined ? ws.connectedConnectors : "—"}
                        </td>
                        <td className="table-cell">
                          <StatusBadge status={ws.status} />
                        </td>
                        <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                          {ws.createdAt || "—"}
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
