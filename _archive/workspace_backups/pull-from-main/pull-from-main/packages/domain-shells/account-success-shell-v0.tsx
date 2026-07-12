/**
 * Account Success Shell — V0 Dashboard Style
 * 
 * Matches V0 aesthetic:
 * - Clean, minimal design with soft green tints
 * - Card-based grid layout
 * - Simple sidebar navigation
 * - Command bar at top
 * - Large KPI metrics
 * - Soft rounded borders
 * - Airy, professional spacing
 */

import { useState } from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  Heart,
  Users,
  Briefcase,
  Target,
  Zap,
  Activity,
  Search,
  Command,
  Bell,
  Settings,
  ChevronRight,
  Plus,
} from "lucide-react";
import { usePlatform } from "@integratewise/bootstrap";
import {
  useDomainNavigation,
  useSignalDetection,
  useSpineData,
} from "./hooks/use-workbench-integration";
import { getBrandConfig, getStoredTheme } from "./utils/branding";

export function AccountSuccessShellV0() {
  const [activeView, setActiveView] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchActive, setSearchActive] = useState(false);

  const { user, orgId } = usePlatform();
  const { accessibleDomains } = useDomainNavigation();
  const { getHighSeveritySignals } = useSignalDetection();
  const { data: accounts } = useSpineData("account");
  const criticalSignals = getHighSeveritySignals();

  const { theme: selectedTheme } = getStoredTheme();
  const brandConfig = getBrandConfig(selectedTheme);

  const navItems = [
    { id: "dashboard", label: "Home", icon: LayoutDashboard },
    { id: "accounts", label: "Account Master", icon: Heart },
    { id: "people", label: "People & Team", icon: Users },
    { id: "objectives", label: "Objectives", icon: Target },
    { id: "health", label: "Health Metrics", icon: Activity },
    { id: "initiatives", label: "Initiatives", icon: Zap },
  ];

  const kpiMetrics = [
    { label: "Active Accounts", value: accounts?.length || 24, change: "+2" },
    { label: "Avg Health Score", value: "78%", change: "+3%" },
    { label: "At-Risk Accounts", value: "3", change: "-1" },
    { label: "Critical Signals", value: criticalSignals.length, change: "0" },
  ];

  return (
    <div className="h-screen bg-white dark:bg-slate-950 flex flex-col">
      {/* Top Command Bar */}
      <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        {/* Left: Logo & Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <Image
            src={brandConfig.logo}
            alt="Brand"
            width={32}
            height={32}
            className="w-8 h-8"
          />
        </div>

        {/* Center: Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              onFocus={() => setSearchActive(true)}
              onBlur={() => setSearchActive(false)}
            />
            <div className="absolute right-3 top-2.5 flex items-center gap-1">
              <kbd className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400">
                ⌘K
              </kbd>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {criticalSignals.length > 0 && (
            <button className="relative p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            </button>
          )}
          <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white text-sm font-medium">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-all duration-300 overflow-hidden ${
            sidebarOpen ? "w-64" : "w-0"
          }`}
        >
          <div className="h-full flex flex-col">
            {/* Org Info */}
            <div className="px-4 py-6 border-b border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                Organization
              </p>
              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                {orgId ? `Org ${orgId.slice(0, 8)}` : "Default Org"}
              </p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-600 px-2 mb-3 uppercase tracking-wider">
                Views
              </p>
              <div className="space-y-1">
                {navItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                      activeView === item.id
                        ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Workbenches */}
              {accessibleDomains.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-600 px-2 mb-3 uppercase tracking-wider">
                    Workbenches
                  </p>
                  <div className="space-y-1">
                    {accessibleDomains.slice(0, 3).map(domain => (
                      <button
                        key={domain.id}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between group"
                      >
                        <span>{domain.name}</span>
                        <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </nav>

            {/* Footer */}
            <div className="px-4 py-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-500">
              <p className="truncate">{user?.name || "User"}</p>
              <p className="text-slate-400 dark:text-slate-600 truncate">
                {user?.role || "Member"}
              </p>
            </div>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-8">
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Page Header */}
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                  {activeView === "dashboard" ? "Home" : "Dashboard"}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {activeView === "dashboard"
                    ? "Welcome to your Account Success workbench"
                    : "View and manage your accounts"}
                </p>
              </div>

              {/* KPI Cards Grid */}
              {activeView === "dashboard" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {kpiMetrics.map((metric, i) => (
                    <div
                      key={i}
                      className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/10 dark:to-green-800/10 border border-green-200 dark:border-green-800/30 rounded-xl p-6 hover:shadow-md transition-shadow"
                    >
                      <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
                        {metric.label}
                      </p>
                      <div className="flex items-baseline justify-between">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">
                          {metric.value}
                        </span>
                        <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                          {metric.change}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Content View */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
                {activeView === "dashboard" && (
                  <DashboardContent accounts={accounts} />
                )}
                {activeView === "accounts" && (
                  <AccountsContent accounts={accounts} />
                )}
                {activeView === "people" && <PeopleContent />}
                {activeView === "objectives" && <ObjectivesContent />}
                {activeView === "health" && <HealthContent />}
                {activeView === "initiatives" && <InitiativesContent />}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Content Components
// ════════════════════════════════════════════════════════════════════════════

function DashboardContent({ accounts }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Recent Activity
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Real-time activity will appear here as it happens across your platform
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { label: "Add Account", icon: Plus },
            { label: "Create Task", icon: Plus },
            { label: "New Initiative", icon: Plus },
          ].map((action, i) => (
            <button
              key={i}
              className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
            >
              <action.icon className="w-4 h-4" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AccountsContent({ accounts }: any) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          All Accounts
        </h2>
        <button className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
          + Add
        </button>
      </div>

      {accounts && accounts.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                  Account
                </th>
                <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                  Health
                </th>
                <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc: any, i: number) => (
                <tr
                  key={i}
                  className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors last:border-0"
                >
                  <td className="px-4 py-3 text-slate-900 dark:text-white">
                    {acc.name || `Account ${i + 1}`}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {acc.health || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2.5 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-center py-12 text-slate-500 dark:text-slate-400">
          No accounts found
        </p>
      )}
    </div>
  );
}

function PeopleContent() {
  return (
    <div className="text-center py-12">
      <Users className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
      <p className="text-slate-500 dark:text-slate-400">People view coming soon</p>
    </div>
  );
}

function ObjectivesContent() {
  return (
    <div className="text-center py-12">
      <Target className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
      <p className="text-slate-500 dark:text-slate-400">
        Objectives view coming soon
      </p>
    </div>
  );
}

function HealthContent() {
  return (
    <div className="text-center py-12">
      <Activity className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
      <p className="text-slate-500 dark:text-slate-400">Health view coming soon</p>
    </div>
  );
}

function InitiativesContent() {
  return (
    <div className="text-center py-12">
      <Zap className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
      <p className="text-slate-500 dark:text-slate-400">
        Initiatives view coming soon
      </p>
    </div>
  );
}

export default AccountSuccessShellV0;
