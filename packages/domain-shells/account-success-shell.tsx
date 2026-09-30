/**
 * Enhanced Account Success Shell — Integrated with Platform Provider
 *
 * Features:
 * - usePlatform() for user/org context
 * - useGateway() for real data
 * - Intelligence Overlay wired to signals
 * - RBAC-driven view filtering
 */

import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Brain,
  Command,
  RefreshCw,
  Settings,
  Sparkles,
  Bell,
  Plus,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { usePlatform } from "@spineworkspace/bootstrap";
import { useGateway } from "@spineworkspace/gateway-sdk";

interface AccountSuccessShellProps {
  onSwitchDomain?: () => void;
}

export function AccountSuccessShell({ onSwitchDomain }: AccountSuccessShellProps) {
  const [activeView, setActiveView] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [intelligenceOpen, setIntelligenceOpen] = useState(false);

  // Platform Context: User, org, permissions
  const { user, permissions, orgId, roles } = usePlatform();

  // Gateway SDK: Real data from Platform
  const { getSignals, getEntityData, getConnectedApps } = useGateway();

  // Load signals on mount
  useEffect(() => {
    if (user?.id && orgId) {
      getSignals(orgId, user.id).catch((err) => console.error("[v0] Failed to load signals:", err));
    }
  }, [user?.id, orgId, getSignals]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "i") {
        e.preventDefault();
        setIntelligenceOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        // TODO: Open command palette
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // RBAC: Filter views based on user permissions
  const accessibleViews = [
    { id: "dashboard", label: "Home", icon: LayoutDashboard },
    { id: "accounts", label: "Accounts", icon: "📊" },
    { id: "health", label: "Health Scores", icon: "❤️" },
    {
      id: "intelligence",
      label: "Intelligence",
      icon: Brain,
      requiresPermission: "view_intelligence",
    },
  ].filter((v) => !v.requiresPermission || permissions.includes(v.requiresPermission));

  return (
    <div className="h-screen w-screen flex overflow-hidden font-sans bg-background">
      {/* Sidebar */}
      <div
        className={`flex-shrink-0 border-r border-border bg-card transition-all ${collapsed ? "w-16" : "w-64"}`}
      >
        {/* User Info */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <span className="text-sm font-semibold text-primary">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </span>
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user?.role || "Member"}</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-2 py-4 space-y-1">
          {accessibleViews.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                activeView === view.id
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
              title={view.label}
            >
              {typeof view.icon === "string" ? (
                <span className="text-base">{view.icon}</span>
              ) : (
                <view.icon className="w-4 h-4" />
              )}
              {!collapsed && <span className="text-sm font-medium">{view.label}</span>}
            </button>
          ))}
        </nav>

        {/* Collapse Toggle */}
        <div className="absolute bottom-4 left-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
            title={collapsed ? "Expand" : "Collapse"}
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground rotate-90" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <div className="flex-shrink-0 h-14 border-b border-border bg-card px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-foreground">Account Success Workbench</h1>
            <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              Organization: {orgId}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent outline-none text-sm placeholder:text-muted-foreground w-32"
              />
            </div>

            {/* Actions */}
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Plus className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors relative">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <button
              onClick={() => setIntelligenceOpen(true)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              title="Intelligence (⌘⇧I)"
            >
              <Brain className="w-4 h-4 text-muted-foreground hover:text-primary" />
            </button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            {activeView === "dashboard" && <DashboardView user={user} orgId={orgId} />}
            {activeView === "accounts" && <AccountsView orgId={orgId} />}
            {activeView === "health" && <HealthScoresView orgId={orgId} />}
            {activeView === "intelligence" && (
              <div className="text-center text-muted-foreground">
                Intelligence view — Open overlay with the Intelligence button
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Intelligence Overlay Trigger (FAB) */}
      <button
        onClick={() => setIntelligenceOpen(true)}
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
        style={{
          background: "linear-gradient(135deg, #00BCD4, #9C27B0)",
          boxShadow: "0 4px 20px rgba(0, 188, 212, 0.3)",
        }}
        title="Open Intelligence (⌘⇧I)"
      >
        <Sparkles className="w-5 h-5 text-white" />
      </button>

      {/* Intelligence Overlay Panel */}
      {intelligenceOpen && (
        <IntelligencePanel onClose={() => setIntelligenceOpen(false)} orgId={orgId} />
      )}
    </div>
  );
}

// Dashboard View Component
function DashboardView({ user, orgId }: { user: any; orgId?: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Welcome, {user?.name}</h2>
        <p className="text-muted-foreground">Here's what's happening with your accounts today</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Accounts", value: "24", trend: "+2" },
          { label: "Avg Health Score", value: "78", trend: "+3" },
          { label: "At-Risk", value: "3", trend: "-1" },
          { label: "Renewals This Month", value: "2", trend: "0" },
        ].map((stat, i) => (
          <div key={i} className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-bold text-foreground">{stat.value}</span>
              <span
                className={`text-xs font-semibold ${stat.trend.startsWith("+") ? "text-green-600" : "text-red-600"}`}
              >
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="rounded-lg border border-border bg-card p-6">
        <h3 className="font-semibold text-foreground mb-4">Recent Activity</h3>
        <p className="text-sm text-muted-foreground">Loading activity from Platform...</p>
      </div>
    </div>
  );
}

// Accounts View Component
function AccountsView({ orgId }: { orgId?: string }) {
  const { getEntityData } = useGateway();
  const [accounts, setAccounts] = useState<any[]>([]);

  useEffect(() => {
    if (orgId) {
      getEntityData("account", orgId)
        .then(setAccounts)
        .catch((err) => console.error("[v0] Failed to load accounts:", err));
    }
  }, [orgId, getEntityData]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-foreground">Accounts</h2>
      {accounts.length > 0 ? (
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                  Account Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">CSM</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                  Health
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc, i) => (
                <tr key={i} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 text-sm text-foreground">{acc.name}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{acc.csm || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{acc.health || "—"}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="px-2 py-1 bg-green-600/20 text-green-600 rounded text-xs font-semibold">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
          No accounts found. Load data from Gateway or Spine.
        </div>
      )}
    </div>
  );
}

// Health Scores View Component
function HealthScoresView({ orgId }: { orgId?: string }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-foreground">Health Scores</h2>
      <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
        Health score visualization will load from Spine data
      </div>
    </div>
  );
}

// Intelligence Panel Component (Overlay)
function IntelligencePanel({ onClose, orgId }: { onClose: () => void; orgId?: string }) {
  const { getSignals } = useGateway();
  const [signals, setSignals] = useState<any[]>([]);

  useEffect(() => {
    if (orgId) {
      getSignals(orgId)
        .then(setSignals)
        .catch((err) => console.error("[v0] Failed to load signals:", err));
    }
  }, [orgId, getSignals]);

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative h-full w-96 bg-card border-l border-border shadow-lg overflow-hidden animate-in slide-in-from-right">
        {/* Header */}
        <div className="flex-shrink-0 px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Intelligence</h3>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded transition-colors">
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="text-sm text-muted-foreground">
            {signals.length > 0 ? (
              <div className="space-y-3">
                {signals.map((signal, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted">
                    <p className="text-sm font-medium text-foreground">{signal.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{signal.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>Loading signals from Platform...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountSuccessShell;
