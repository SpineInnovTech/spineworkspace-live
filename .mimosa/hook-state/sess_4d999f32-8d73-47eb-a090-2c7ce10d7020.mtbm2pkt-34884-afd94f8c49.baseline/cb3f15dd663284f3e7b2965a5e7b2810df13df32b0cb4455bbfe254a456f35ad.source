"use client";

import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { useState } from "react";

interface Organization {
  id: string;
  name: string;
  tier: "starter" | "professional" | "enterprise";
  workspaces: number;
  users: number;
  connectors: number;
  status: "active" | "suspended" | "pending";
  createdAt: string;
}

const ORGANIZATIONS: Organization[] = [
  {
    id: "org-001",
    name: "Acme Corporation",
    tier: "enterprise",
    workspaces: 12,
    users: 247,
    connectors: 89,
    status: "active",
    createdAt: "Jan 15, 2024",
  },
  {
    id: "org-002",
    name: "TechStart Inc",
    tier: "professional",
    workspaces: 3,
    users: 42,
    connectors: 12,
    status: "active",
    createdAt: "Mar 22, 2024",
  },
  {
    id: "org-003",
    name: "Global Services Ltd",
    tier: "enterprise",
    workspaces: 8,
    users: 156,
    connectors: 64,
    status: "active",
    createdAt: "Feb 10, 2024",
  },
];

function StatusBadge({ status }: { status: "active" | "suspended" | "pending" }) {
  const config = {
    active: { bg: "bg-[var(--iw-status-success)]/10", text: "text-[var(--iw-status-success)]" },
    suspended: { bg: "bg-[var(--iw-status-danger)]/10", text: "text-[var(--iw-status-danger)]" },
    pending: { bg: "bg-[var(--iw-status-warning)]/10", text: "text-[var(--iw-status-warning)]" },
  };
  const c = config[status];
  return (
    <span className={`${c.bg} ${c.text} px-2.5 py-1 rounded-full text-xs font-semibold capitalize`}>
      {status}
    </span>
  );
}

function TierBadge({ tier }: { tier: "starter" | "professional" | "enterprise" }) {
  const config = {
    starter: { bg: "bg-[#84cc16]/10", text: "text-[#84cc16]" },
    professional: { bg: "bg-[var(--iw-primary)]/10", text: "text-[var(--iw-primary)]" },
    enterprise: { bg: "bg-[var(--iw-gold)]/10", text: "text-[var(--iw-gold)]" },
  };
  const c = config[tier];
  return (
    <span className={`${c.bg} ${c.text} px-2.5 py-1 rounded-full text-xs font-semibold capitalize`}>
      {tier}
    </span>
  );
}

export default function OrganizationsPage() {
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);

  return (
    <div className="flex h-screen bg-[var(--iw-surface-canvas)]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="page-container max-w-7xl">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-text-accent)]">
                  Organization Management
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-strong)] mt-2">
                  Organizations
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Manage tenant organizations, workspaces, and provisioning
                </p>
              </div>
              <button className="px-4 py-2 bg-[var(--iw-primary)] text-white rounded-lg font-semibold hover:bg-[var(--iw-primary-hover)] transition-colors">
                + New Organization
              </button>
            </div>

            {/* Organization Tabs */}
            <div className="mt-8">
              <div className="tab-list">
                <button className="tab-trigger [data-state=active]">Overview</button>
                <button className="tab-trigger">Configuration</button>
                <button className="tab-trigger">Dependencies</button>
                <button className="tab-trigger">Access</button>
                <button className="tab-trigger">Health</button>
                <button className="tab-trigger">Activity</button>
                <button className="tab-trigger">Audit</button>
              </div>
            </div>

            {/* Filters & Search */}
            <div className="mt-6 flex gap-3 items-center">
              <input type="text" placeholder="Search organizations..." className="input flex-1" />
              <select className="input">
                <option>All Tiers</option>
                <option>Starter</option>
                <option>Professional</option>
                <option>Enterprise</option>
              </select>
              <select className="input">
                <option>All Status</option>
                <option>Active</option>
                <option>Suspended</option>
              </select>
            </div>

            {/* Organizations Table */}
            <div className="mt-6 border border-[var(--iw-border-subtle)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="table-head">
                    <th className="table-cell text-left">Organization</th>
                    <th className="table-cell text-left">Tier</th>
                    <th className="table-cell text-center">Workspaces</th>
                    <th className="table-cell text-center">Users</th>
                    <th className="table-cell text-center">Connectors</th>
                    <th className="table-cell text-left">Status</th>
                    <th className="table-cell text-left">Created</th>
                    <th className="table-cell text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ORGANIZATIONS.map((org) => (
                    <tr
                      key={org.id}
                      className="table-row cursor-pointer"
                      onClick={() => setSelectedOrg(org.id)}
                    >
                      <td className="table-cell font-semibold">{org.name}</td>
                      <td className="table-cell">
                        <TierBadge tier={org.tier} />
                      </td>
                      <td className="table-cell text-center text-sm text-[var(--iw-text-muted)]">
                        {org.workspaces}
                      </td>
                      <td className="table-cell text-center text-sm text-[var(--iw-text-muted)]">
                        {org.users}
                      </td>
                      <td className="table-cell text-center text-sm text-[var(--iw-text-muted)]">
                        {org.connectors}
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={org.status} />
                      </td>
                      <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                        {org.createdAt}
                      </td>
                      <td className="table-cell text-center">
                        <button className="text-sm text-[var(--iw-status-info)] hover:text-[var(--iw-primary)] transition-colors">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Selected Organization Details */}
            {selectedOrg && (
              <div className="mt-8 card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title">
                    {ORGANIZATIONS.find((o) => o.id === selectedOrg)?.name} - Details
                  </h2>
                  <button
                    onClick={() => setSelectedOrg(null)}
                    className="text-[var(--iw-text-muted)] hover:text-[var(--iw-text-default)] transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--iw-border-subtle)]">
                  {Object.entries(ORGANIZATIONS.find((o) => o.id === selectedOrg) || {}).map(
                    ([key, value]) => (
                      <div key={key}>
                        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--iw-text-muted)]">
                          {key.replace(/([A-Z])/g, " $1").toUpperCase()}
                        </label>
                        <p className="text-sm text-[var(--iw-text-default)] mt-1">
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
