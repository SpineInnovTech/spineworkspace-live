"use client";

import { useEffect, useState } from "react";
import { getOrganizations } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { Organization } from "@/app/(workspace)/platform/console/_lib/types";

function StatusBadge({ status }: { status?: Organization["status"] }) {
  if (!status) return <span className="text-[var(--iw-text-muted)]">—</span>;
  const config = {
    active: { bg: "bg-[var(--iw-success-soft)]", text: "text-[var(--iw-success)]" },
    suspended: { bg: "bg-[var(--iw-danger-soft)]", text: "text-[var(--iw-danger)]" },
    pending: { bg: "bg-[var(--iw-warning-soft)]", text: "text-[var(--iw-warning)]" },
    inactive: { bg: "bg-[var(--iw-bg-sunken)]", text: "text-[var(--iw-text-muted)]" },
    archived: { bg: "bg-[var(--iw-bg-sunken)]", text: "text-[var(--iw-text-muted)]" },
  };
  const c = config[status] || config.active;
  return (
    <span className={`${c.bg} ${c.text} px-2.5 py-1 rounded-full text-xs font-semibold capitalize`}>
      {status}
    </span>
  );
}

function PlanBadge({ plan }: { plan: Organization["plan"] }) {
  const config = {
    trial: { bg: "bg-[var(--iw-bg-sunken)] text-[var(--iw-text-secondary)]" },
    starter: { bg: "bg-[var(--iw-bg-sunken)] text-[var(--iw-text-secondary)]" },
    growth: { bg: "bg-[var(--iw-primary-soft)] text-[var(--iw-primary)]" },
    enterprise: { bg: "bg-[var(--iw-info-soft)] text-[var(--iw-info)]" },
  };
  const c = (plan && config[plan as keyof typeof config]) || {
    bg: "bg-[var(--iw-bg-sunken)] text-[var(--iw-text-muted)]",
  };
  return (
    <span className={`${c.bg} px-2.5 py-1 rounded-full text-xs font-semibold capitalize`}>
      {plan || "—"}
    </span>
  );
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrganizations().then((orgs) => {
      setOrganizations(orgs);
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
                  Founder Governance Seat
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Organizations
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Tenants returned by workspace discovery for this account.
                </p>
              </div>
            </div>

            {/* Organizations Table */}
            <div className="mt-8 border border-[var(--iw-border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Organization</th>
                    <th className="table-cell text-left">Plan / Tier</th>
                    <th className="table-cell text-center">Tenants</th>
                    <th className="table-cell text-left">Region</th>
                    <th className="table-cell text-left">Status</th>
                    <th className="table-cell text-left">Created</th>
                    <th className="table-cell text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--iw-text-muted)]">
                        Loading live organization data...
                      </td>
                    </tr>
                  ) : organizations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--iw-text-muted)]">
                        No organizations discovered from control plane. Ensure the connected service or the connected service is running.
                      </td>
                    </tr>
                  ) : (
                    organizations.map((org) => (
                      <tr
                        key={org.id}
                        className="table-row cursor-pointer"
                        onClick={() => setSelectedOrg(org.id)}
                      >
                        <td className="table-cell font-semibold">
                          <div>{org.name}</div>
                          <div className="text-xs text-[var(--iw-text-muted)] font-mono">{org.slug}</div>
                        </td>
                        <td className="table-cell">
                          <PlanBadge plan={org.plan} />
                        </td>
                        <td className="table-cell text-center text-sm text-[var(--iw-text-muted)] font-mono">
                          {org.tenantCount ?? "—"}
                        </td>
                        <td className="table-cell text-sm text-[var(--iw-text-muted)] font-mono">
                          {org.region || "—"}
                        </td>
                        <td className="table-cell">
                          <StatusBadge status={org.status} />
                        </td>
                        <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                          {org.createdAt || "—"}
                        </td>
                        <td className="table-cell text-center">
                          <button className="text-sm text-[var(--iw-info)] hover:text-[var(--iw-primary)] transition-colors">
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Selected Organization Details */}
            {selectedOrg && (
              <div className="mt-8 card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title">
                    {organizations.find((o) => o.id === selectedOrg)?.name} - Tenant Boundary
                  </h2>
                  <button
                    onClick={() => setSelectedOrg(null)}
                    className="text-[var(--iw-text-muted)] hover:text-[var(--iw-text-primary)] transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--iw-border)]">
                  {Object.entries(organizations.find((o) => o.id === selectedOrg) || {})
                    .filter(([, value]) => value !== undefined && value !== "")
                    .map(
                    ([key, value]) => (
                      <div key={key}>
                        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--iw-text-muted)]">
                          {key.replace(/([A-Z])/g, " $1").toUpperCase()}
                        </label>
                        <p className="text-sm text-[var(--iw-text-primary)] mt-1 font-mono">
                          {String(value)}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
