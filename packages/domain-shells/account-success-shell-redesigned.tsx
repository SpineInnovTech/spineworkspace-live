/**
 * Professional Account Success Shell - Redesigned
 *
 * - Generous spacing & professional typography
 * - Well-organized layout with clear visual hierarchy
 * - Integrated hooks for backend & cross-app navigation
 * - RBAC-driven view filtering
 * - Real-time data from Spine, Memory, Governance
 */

import { useState } from "react";
import Image from "next/image";
import {
  LayoutGrid,
  Users,
  TrendingUp,
  Brain,
  Bell,
  Plus,
  Search,
  Settings,
  ChevronDown,
  Command,
} from "lucide-react";
import { usePlatform } from "@spineworkspace/bootstrap";
import {
  useDomainNavigation,
  useSignalDetection,
  useSpineData,
  useConnectedAppsSync,
} from "./hooks/use-workbench-integration";
import { getBrandConfig, getStoredTheme } from "./utils/branding";

export function AccountSuccessShellRedesigned() {
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [intelligenceOpen, setIntelligenceOpen] = useState(false);

  const { user, permissions, orgId } = usePlatform();
  const { accessibleDomains, navigateToDomain } = useDomainNavigation();
  const { signals, getHighSeveritySignals } = useSignalDetection();
  const { data: accounts } = useSpineData("account");
  const { apps } = useConnectedAppsSync();

  const criticalSignals = getHighSeveritySignals();

  // Brand configuration
  const { theme: selectedTheme } = getStoredTheme();
  const brandConfig = getBrandConfig(selectedTheme);

  // View definitions with RBAC
  const views = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutGrid,
      permission: undefined,
    },
    {
      id: "accounts",
      label: "Accounts",
      icon: Users,
      permission: undefined,
    },
    {
      id: "health",
      label: "Health Scores",
      icon: TrendingUp,
      permission: undefined,
    },
    {
      id: "intelligence",
      label: "Intelligence",
      icon: Brain,
      permission: "view_intelligence",
    },
  ].filter((view) => !view.permission || permissions.includes(view.permission));

  return (
    <div className="h-screen w-full flex bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`flex-shrink-0 border-r border-border bg-card transition-all duration-300 ${
          sidebarOpen ? "w-80" : "w-0 -ml-1"
        } overflow-hidden`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex-shrink-0 px-8 py-6 border-b border-border">
            <div className="space-y-4">
              {/* Brand Logo */}
              <div className="mb-4">
                <Image
                  src={brandConfig.logo}
                  alt="Brand Logo"
                  width={48}
                  height={48}
                  className="w-12 h-12"
                  priority
                />
              </div>

              {/* User Profile */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-foreground truncate">
                    {user?.name || "User"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">{user?.role || "Member"}</p>
                  {orgId && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Org: {orgId.slice(0, 8)}...
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
            {/* Domain Navigation */}
            <div className="mb-8">
              <p className="text-xs font-semibold text-muted-foreground mb-3 px-3 uppercase tracking-wider">
                Workbenches
              </p>
              {accessibleDomains.map((domain) => (
                <button
                  key={domain.id}
                  onClick={() => navigateToDomain(domain.id)}
                  className={`w-full text-left px-3 py-3 rounded-lg transition-colors ${
                    domain.id === "account-success"
                      ? "bg-primary/15 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{domain.icon}</span>
                    <span className="text-sm">{domain.name}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Views */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-3 px-3 uppercase tracking-wider">
                Views
              </p>
              <div className="space-y-1">
                {views.map((view) => (
                  <button
                    key={view.id}
                    onClick={() => setActiveView(view.id)}
                    className={`w-full text-left px-3 py-3 rounded-lg transition-colors flex items-center gap-3 ${
                      activeView === view.id
                        ? "bg-primary/15 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <view.icon className="w-4 h-4" />
                    <span className="text-sm">{view.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Connected Apps */}
            {apps.length > 0 && (
              <div className="mt-8 pt-8 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground mb-3 px-3 uppercase tracking-wider">
                  Connected Apps
                </p>
                <div className="space-y-2">
                  {apps.map((app) => (
                    <div
                      key={app.id}
                      className="px-3 py-2 rounded-lg bg-muted/30 text-xs flex items-center justify-between"
                    >
                      <span className="text-muted-foreground">{app.name}</span>
                      <div
                        className={`w-2 h-2 rounded-full ${
                          app.status === "connected"
                            ? "bg-green-500"
                            : app.status === "syncing"
                              ? "bg-yellow-500 animate-pulse"
                              : "bg-red-500"
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </nav>

          {/* Footer */}
          <div className="flex-shrink-0 px-4 py-6 border-t border-border space-y-2">
            <button className="w-full px-4 py-2 text-sm text-foreground hover:bg-muted rounded-lg transition-colors">
              Settings
            </button>
            <button className="w-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors text-left flex items-center gap-2">
              <Command className="w-3 h-3" />
              <span>⌘K</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex-shrink-0 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="h-20 px-8 flex items-center justify-between">
            {/* Left: Toggle & Title */}
            <div className="flex items-center gap-6">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle sidebar"
                className="p-2 hover:bg-muted rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>

              <div>
                <h1 className="text-lg font-semibold text-foreground">Account Success Workbench</h1>
                <p className="text-xs text-muted-foreground mt-1">Powered by Spine SSOT</p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-muted rounded-lg">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search..."
                  aria-label="Search accounts and data"
                  className="bg-transparent outline-none text-sm placeholder:text-muted-foreground w-40"
                />
              </div>

              {/* Critical Signals Badge */}
              {criticalSignals.length > 0 && (
                <button
                  onClick={() => setIntelligenceOpen(true)}
                  aria-label="View notifications and critical signals"
                  className="relative px-3 py-2 rounded-lg hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                </button>
              )}

              {/* Intelligence Button */}
              <button
                onClick={() => setIntelligenceOpen(true)}
                className="px-4 py-2 rounded-lg bg-primary/10 text-primary font-medium text-sm hover:bg-primary/20 transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Brain className="w-4 h-4" />
                Intelligence
              </button>

              {/* Actions Menu */}
              <button
                aria-label="Settings"
                className="p-2 hover:bg-muted rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Settings className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="max-w-7xl mx-auto">
              {activeView === "dashboard" && (
                <DashboardView user={user} accounts={accounts} signals={signals} />
              )}
              {activeView === "accounts" && <AccountsView accounts={accounts} />}
              {activeView === "health" && <HealthView accounts={accounts} />}
              {activeView === "intelligence" && <IntelligenceView signals={signals} />}
            </div>
          </div>
        </main>
      </div>

      {/* Intelligence Overlay */}
      {intelligenceOpen && (
        <IntelligencePanel onClose={() => setIntelligenceOpen(false)} signals={criticalSignals} />
      )}
    </div>
  );
}

// ============================================================================
// Views
// ============================================================================

function DashboardView({ user, accounts, signals }: any) {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Welcome back, {user?.name}</h2>
        <p className="text-base text-muted-foreground">
          Here's a summary of your account portfolio
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Active Accounts", value: accounts?.length || 24, change: "+2" },
          { label: "Avg Health Score", value: "78%", change: "+3%" },
          { label: "At-Risk", value: "3", change: "-1" },
          {
            label: "Critical Signals",
            value: signals?.filter((s: any) => s.severity === "critical").length || 0,
            change: "0",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="p-6 rounded-xl border border-border bg-card hover:border-border/80 transition-colors"
          >
            <p className="text-sm text-muted-foreground mb-3">{stat.label}</p>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold text-foreground">{stat.value}</span>
              <span className="text-xs font-semibold text-green-600">{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-border bg-card p-8">
        <h3 className="text-lg font-semibold text-foreground mb-6">Recent Activity</h3>
        <p className="text-sm text-muted-foreground">
          Real-time activity will populate here as it happens across your platform
        </p>
      </div>
    </div>
  );
}

function AccountsView({ accounts }: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Accounts</h2>
        <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Account
        </button>
      </div>

      {accounts && accounts.length > 0 ? (
        <div className="border border-border rounded-xl overflow-hidden bg-card">
          <table className="w-full">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Account
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">CSM</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Health
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc: any, i: number) => (
                <tr
                  key={i}
                  className="border-b border-border hover:bg-muted/40 transition-colors last:border-0"
                >
                  <td className="px-6 py-4 text-sm text-foreground font-medium">
                    {acc.name || `Account ${i + 1}`}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{acc.csm || "—"}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{acc.health || "—"}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="px-3 py-1 bg-green-500/15 text-green-600 rounded-full text-xs font-semibold">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 border border-border rounded-xl bg-card">
          <p className="text-muted-foreground">No accounts found</p>
        </div>
      )}
    </div>
  );
}

function HealthView({ accounts }: any) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Health Scores</h2>
      <div className="border border-border rounded-xl bg-card p-12 text-center">
        <TrendingUp className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
        <p className="text-muted-foreground">Health score visualization coming soon</p>
      </div>
    </div>
  );
}

function IntelligenceView({ signals }: any) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Intelligence</h2>
      {signals && signals.length > 0 ? (
        <div className="grid gap-4">
          {signals.map((signal: any, i: number) => (
            <div
              key={i}
              className="p-6 rounded-xl border border-border bg-card hover:border-border/80 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-foreground">{signal.title}</h4>
                <span className="text-xs font-semibold text-muted-foreground">
                  {signal.confidence}%
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{signal.description}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border border-border rounded-xl bg-card">
          <p className="text-muted-foreground">No signals available</p>
        </div>
      )}
    </div>
  );
}

function IntelligencePanel({ onClose, signals }: any) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative h-full w-full max-w-md bg-card border-l border-border shadow-xl overflow-hidden animate-in slide-in-from-right">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex-shrink-0 px-6 py-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">Intelligence</h3>
            </div>
            <button
              onClick={onClose}
              aria-label="Close panel"
              className="p-1 hover:bg-muted rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
            {signals && signals.length > 0 ? (
              signals.map((signal: any, i: number) => (
                <div
                  key={i}
                  className="p-4 rounded-lg bg-muted/40 border border-border/50 space-y-2"
                >
                  <p className="text-sm font-semibold text-foreground">{signal.title}</p>
                  <p className="text-xs text-muted-foreground">{signal.description}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No critical signals</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountSuccessShellRedesigned;
