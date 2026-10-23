"use client";

import { useEffect, useState } from "react";
import { getUsers } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { PlatformUser } from "@/app/(workspace)/platform/console/_lib/types";

function RoleBadge({ role }: { role?: string }) {
  if (!role) return <span className="text-[var(--iw-text-muted)]">—</span>;
  const isOwner = role.toLowerCase().includes("owner") || role.toLowerCase().includes("admin");
  const bg = isOwner ? "bg-[var(--iw-primary-soft)] text-[var(--iw-primary)]" : "bg-[var(--iw-info-soft)] text-[var(--iw-info)]";
  return (
    <span className={`${bg} px-2.5 py-1 rounded-full text-xs font-semibold capitalize`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status?: PlatformUser["status"] }) {
  if (!status) return <span className="text-[var(--iw-text-muted)]">—</span>;
  const isLive = status === "active";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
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

export default function UsersPage() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers().then((u) => {
      setUsers(u);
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
                  Identity & Access Governance
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Platform Users & Operators
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Authenticated human operators, role bindings, and Descope identity principals
                </p>
              </div>
            </div>

            {/* Users Table */}
            <div className="mt-8 border border-[var(--iw-border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Operator / User</th>
                    <th className="table-cell text-left">Email</th>
                    <th className="table-cell text-left">Role Binding</th>
                    <th className="table-cell text-left">IdP Provider</th>
                    <th className="table-cell text-center">MFA</th>
                    <th className="table-cell text-left">Status</th>
                    <th className="table-cell text-left">Last Seen</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--iw-text-muted)]">
                        Loading live platform user data...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--iw-text-muted)]">
                        No signed-in session was returned. Sign in via One Auth to establish identity.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="table-row">
                        <td className="table-cell font-semibold text-[var(--iw-text-primary)]">
                          {user.name}
                        </td>
                        <td className="table-cell font-mono text-xs text-[var(--iw-text-muted)]">
                          {user.email || "—"}
                        </td>
                        <td className="table-cell">
                          <RoleBadge role={user.role} />
                        </td>
                        <td className="table-cell font-mono text-xs uppercase text-[var(--iw-text-secondary)]">
                          {user.identityProvider || "—"}
                        </td>
                        <td className="table-cell text-center text-xs">
                          {user.mfaEnabled === true ? (
                            <span className="text-[var(--iw-success)] font-bold">Enforced</span>
                          ) : user.mfaEnabled === false ? (
                            <span className="text-[var(--iw-text-muted)] font-mono">Not enabled</span>
                          ) : (
                            <span className="text-[var(--iw-text-muted)]">—</span>
                          )}
                        </td>
                        <td className="table-cell">
                          <StatusBadge status={user.status} />
                        </td>
                        <td className="table-cell text-xs text-[var(--iw-text-muted)]">
                          {user.lastSeen || "—"}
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
