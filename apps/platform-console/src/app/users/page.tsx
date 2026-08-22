"use client";

import { useEffect, useState } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  orgId: string;
  lastSeen: string;
  mfaEnabled: boolean;
  identityProvider: string;
}

function RoleBadge({ role }: { role: string }) {
  const config: Record<string, { bg: string; text: string }> = {
    admin: { bg: "bg-[var(--iw-status-danger)]/10", text: "text-[var(--iw-status-danger)]" },
    operator: { bg: "bg-[var(--iw-primary)]/10", text: "text-[var(--iw-primary)]" },
    viewer: { bg: "bg-[#84cc16]/10", text: "text-[#84cc16]" },
  };
  const c = config[role] ?? config.viewer;
  return (
    <span className={`${c.bg} ${c.text} px-2.5 py-1 rounded-full text-xs font-semibold capitalize`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    active: {
      bg: "bg-[var(--iw-status-success)]/10",
      text: "text-[var(--iw-status-success)]",
      label: "Active",
    },
    inactive: {
      bg: "bg-[var(--iw-status-warning)]/10",
      text: "text-[var(--iw-status-warning)]",
      label: "Inactive",
    },
    suspended: {
      bg: "bg-[var(--iw-status-danger)]/10",
      text: "text-[var(--iw-status-danger)]",
      label: "Suspended",
    },
    pending: {
      bg: "bg-[var(--iw-status-info)]/10",
      text: "text-[var(--iw-status-info)]",
      label: "Pending",
    },
  };
  const c = config[status] ?? config.inactive;
  return (
    <span className={`${c.bg} ${c.text} px-2.5 py-1 rounded-full text-xs font-semibold`}>
      {c.label}
    </span>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/v1/console/users");
        if (res.ok) {
          const data = await res.json();
          setUsers(data.data ?? []);
        }
      } catch {
        // Gateway not reachable — empty state is shown
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="page-container max-w-7xl">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-text-accent)]">
            Identity & Access
          </p>
          <h1 className="text-3xl font-bold text-[var(--iw-text-strong)] mt-2">Users</h1>
          <p className="text-[var(--iw-text-muted)] mt-2">
            Manage platform users, roles, and permissions
          </p>
        </div>
        <button className="px-4 py-2 bg-[var(--iw-primary)] text-white rounded-lg font-semibold hover:bg-[var(--iw-primary-hover)] transition-colors">
          + Invite User
        </button>
      </div>

      {/* Object Management Tabs */}
      <div className="mt-8">
        <div className="tab-list">
          <button className="tab-trigger [data-state=active]">Overview</button>
          <button className="tab-trigger">Configuration</button>
          <button className="tab-trigger">Dependencies</button>
          <button className="tab-trigger">Access</button>
          <button className="tab-trigger">Health</button>
          <button className="tab-trigger">Usage</button>
          <button className="tab-trigger">Activity</button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-xs font-semibold uppercase text-[var(--iw-text-muted)]">
            Total Users
          </p>
          <p className="text-2xl font-bold text-[var(--iw-text-strong)] mt-2">{users.length}</p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase text-[var(--iw-text-muted)]">
            Active
          </p>
          <p className="text-2xl font-bold text-[var(--iw-status-success)] mt-2">
            {users.filter((u) => u.status === "active").length}
          </p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase text-[var(--iw-text-muted)]">
            Pending
          </p>
          <p className="text-2xl font-bold text-[var(--iw-status-warning)] mt-2">
            {users.filter((u) => u.status === "pending").length}
          </p>
        </div>
        <div className="card">
          <p className="text-xs font-semibold uppercase text-[var(--iw-text-muted)]">
            Suspended
          </p>
          <p className="text-2xl font-bold text-[var(--iw-status-danger)] mt-2">
            {users.filter((u) => u.status === "suspended").length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex gap-3 items-center">
        <input
          type="text"
          placeholder="Search by name or email..."
          className="input flex-1"
        />
        <select className="input">
          <option>All Roles</option>
          <option>Admin</option>
          <option>Operator</option>
          <option>Viewer</option>
        </select>
        <select className="input">
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 text-sm text-[var(--iw-text-muted)]">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="mt-6 card text-center text-sm text-[var(--iw-text-muted)] py-8">
          No users found. Connect the Gateway to see platform users.
        </div>
      ) : (
        <>
          {/* Users Table */}
          <div className="mt-6 border border-[var(--iw-border-subtle)] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="table-head">
                  <th className="table-cell text-left">User</th>
                  <th className="table-cell text-left">Email</th>
                  <th className="table-cell text-left">Role</th>
                  <th className="table-cell text-left">Organization</th>
                  <th className="table-cell text-left">Last Active</th>
                  <th className="table-cell text-left">Status</th>
                  <th className="table-cell text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="table-row cursor-pointer"
                    onClick={() => setSelectedUser(user.id)}
                  >
                    <td className="table-cell font-semibold">{user.name}</td>
                    <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                      {user.email}
                    </td>
                    <td className="table-cell">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                      {user.orgId}
                    </td>
                    <td className="table-cell text-sm text-[var(--iw-text-muted)]">
                      {user.lastSeen}
                    </td>
                    <td className="table-cell">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="table-cell text-center">
                      <button className="text-sm text-[var(--iw-status-info)] hover:text-[var(--iw-primary)] transition-colors">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-[var(--iw-text-muted)]">
              Showing {users.length} user{users.length === 1 ? "" : "s"}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
