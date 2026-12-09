import React, { useState } from "react";
import {
  Activity,
  AppWindow,
  Bell,
  Blocks,
  BookOpen,
  Bot,
  Box,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  CreditCard,
  Database,
  FileCode2,
  FileText,
  FolderKanban,
  Gauge,
  GitBranch,
  Globe,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link2,
  ListChecks,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Puzzle,
  RefreshCw,
  Route,
  ScrollText,
  Search,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Users,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";
import "../_group.css";
import { SpineLogoMark, StatusPill } from "./SpineBrand";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

export const CUSTOMER_NAV_SECTIONS: NavSection[] = [
  {
    id: "platform",
    label: "PLATFORM",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "activity-readiness", label: "Activity & Readiness", icon: ListChecks },
    ],
  },
  {
    id: "ecosystem",
    label: "ECOSYSTEM & MARKETPLACES",
    items: [
      { id: "connector-marketplace", label: "Connector Marketplace", icon: Blocks },
      { id: "mcp-marketplace", label: "MCP Marketplace", icon: Cpu },
      { id: "plugins-skills", label: "Plugins, Skills & Accelerators", icon: Puzzle },
      { id: "connected-hosts", label: "Connected AI Hosts", icon: Globe },
    ],
  },
  {
    id: "integrate",
    label: "INTEGRATE & CONFIGURE",
    items: [
      { id: "integration-manager", label: "Integration Manager", icon: Plug },
      { id: "activation-manager", label: "Activation Manager", icon: Zap },
      { id: "configuration-manager", label: "Configuration Manager", icon: Sliders },
      { id: "routes-mapping", label: "Integration Routes & Mapping", icon: Route },
      { id: "capability-fabric", label: "Capability Fabric & MCP Pool", icon: Layers },
    ],
  },
  {
    id: "context",
    label: "CONTEXT & MEMORY",
    items: [
      { id: "memory-knowledge", label: "Memory & Knowledge", icon: BookOpen },
      { id: "memory-triage", label: "Memory Planes & Triage", icon: GitBranch },
      { id: "spine-fabric", label: "Book of Records & Spine Fabric", icon: Database },
      { id: "context-bundles", label: "Context Bundles & Projections", icon: Box },
      { id: "files-media", label: "Files & Media", icon: FileText },
      { id: "continuity", label: "Continuity & Checkpoints", icon: RefreshCw },
      { id: "pipelines", label: "Pipelines & Event Backbone", icon: Workflow },
    ],
  },
  {
    id: "agentic",
    label: "AGENTIC HOME",
    items: [
      { id: "twin-home", label: "Twin Home & Chat", icon: Sparkles },
      { id: "agents-runs", label: "Agents & Live Runs", icon: Bot },
      { id: "models-routing", label: "Models & Routing", icon: Cpu },
      { id: "playground-evals", label: "Playground & Evaluations", icon: Terminal },
    ],
  },
  {
    id: "govern",
    label: "GOVERN & OBSERVE",
    items: [
      { id: "approvals", label: "Approvals & Execution", icon: ShieldCheck, badge: "4" },
      { id: "policies", label: "Governance Policies", icon: Lock },
      { id: "hermes", label: "Hermes Executions & Readback", icon: CheckCircle2 },
      { id: "audit", label: "Fortress Audit & Traces", icon: ScrollText },
      { id: "observability", label: "Observability & Health", icon: Activity },
    ],
  },
  {
    id: "infrastructure",
    label: "INFRASTRUCTURE",
    items: [
      { id: "service-management", label: "Service Management", icon: Server },
      { id: "estate", label: "Estate", icon: FolderKanban },
      { id: "deployments", label: "Deployment & Release", icon: GitBranch },
      { id: "incidents", label: "Incidents & Change", icon: ShieldAlert },
      { id: "secrets", label: "Secrets & Bindings", icon: KeyRound },
      { id: "data-ops", label: "Data Operations", icon: Database },
    ],
  },
  {
    id: "developers",
    label: "DEVELOPERS",
    items: [
      { id: "api-playground", label: "API Playground", icon: Code2 },
      { id: "api-keys", label: "API Keys & Service Principals", icon: KeyRound },
      { id: "webhooks", label: "Webhooks & Deliveries", icon: Webhook },
      { id: "request-logs", label: "Request Logs & Usage", icon: FileCode2 },
    ],
  },
  {
    id: "admin",
    label: "ORGANIZATION ADMIN",
    items: [
      { id: "org-workspaces", label: "Organization & Workspaces", icon: Building2 },
      { id: "members", label: "Members & One Access", icon: Users },
      { id: "one-auth", label: "One Auth & Security", icon: Shield },
      { id: "metering", label: "Usage & Metering", icon: Gauge },
      { id: "billing", label: "Billing", icon: CreditCard },
      { id: "app-registry", label: "Application Registry", icon: AppWindow },
    ],
  },
];

export interface CustomerShellProps {
  activeNav: string;
  activeTopTab?: "platform" | "agentic" | "admin";
  verificationLevel?: "DECLARED" | "OBSERVED" | "EXECUTED";
  rightRail?: React.ReactNode;
  children: React.ReactNode;
}

export function DefaultRightRail() {
  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Governance Queue */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[12px] font-semibold text-[#0F172A] tracking-tight">
            Governance Queue
          </span>
          <StatusPill tone="partial" dot={false}>
            3 active
          </StatusPill>
        </div>
        <div className="space-y-2.5">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-semibold text-[#0F172A]">
                Plan Freeze · Prod v2.5.0
              </span>
              <StatusPill tone="contract" dot={false}>
                Plan Freeze
              </StatusPill>
            </div>
            <p className="text-[11px] text-[#64748B] leading-snug">
              Promotion of Salesforce route mapping requires dual sign-off.
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>plan:8f2a9c41</span>
              <span>12m ago</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/60 p-2.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-semibold text-[#0F172A]">
                HubSpot Bulk Write
              </span>
              <StatusPill tone="partial" dot={false}>
                Approval Awaiting
              </StatusPill>
            </div>
            <p className="text-[11px] text-[#64748B] leading-snug">
              Twin proposed 18 contact updates; 1 overdue SLA.
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>plan:3c1d7e09</span>
              <span className="text-[#D97706] font-medium">Overdue 14m</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-semibold text-[#0F172A]">
                Stripe Subscription Sync
              </span>
              <StatusPill tone="contract" dot={false}>
                Readback Pending
              </StatusPill>
            </div>
            <p className="text-[11px] text-[#64748B] leading-snug">
              Hermes dispatched; awaiting independent provider readback.
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>hermes:904b2a</span>
              <span>42s ago</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[12px] font-semibold text-[#0F172A] tracking-tight">
            Recent Activity
          </span>
          <span className="text-[10px] text-[#64748B] spine-mono">Sample</span>
        </div>
        <div className="space-y-3">
          {[
            {
              title: "Salesforce readback verified",
              actor: "Hermes Worker",
              corr: "corr_9f21a8e4",
              time: "2m ago",
              tone: "verified" as const,
            },
            {
              title: "Context Bundle rev-482 assembled",
              actor: "Spine Fabric",
              corr: "corr_7c04d1b2",
              time: "6m ago",
              tone: "contract" as const,
            },
            {
              title: "OAuth scope check failed (Zendesk)",
              actor: "Integration Mgr",
              corr: "corr_5a88e3f0",
              time: "19m ago",
              tone: "unavailable" as const,
            },
          ].map((ev) => (
            <div key={ev.corr} className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    ev.tone === "verified"
                      ? "#059669"
                      : ev.tone === "unavailable"
                        ? "#E11D48"
                        : "#4F46E5",
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[#0F172A] truncate">
                  {ev.title}
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#64748B] mt-0.5">
                  <span>{ev.actor}</span>
                  <span>{ev.time}</span>
                </div>
                <div className="text-[10px] text-[#64748B] spine-mono mt-0.5">
                  {ev.corr}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Role & Authority Notice */}
      <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-3.5">
        <div className="flex items-center gap-2 mb-1.5">
          <Shield className="h-3.5 w-3.5 text-[#4F46E5] shrink-0" />
          <span className="text-[11px] font-semibold text-[#312E81]">
            Role &amp; Authority Boundary
          </span>
        </div>
        <p className="text-[11px] text-[#3730A3] leading-relaxed">
          Signed in as <span className="font-semibold">Tenant Admin</span> in{" "}
          <span className="spine-mono text-[10px]">acme/rev-ops/prod</span>.
          No authority lives in this UI; discovery never grants execution
          permission.
        </p>
      </div>
    </div>
  );
}

export function CustomerShell({
  activeNav,
  activeTopTab = "platform",
  verificationLevel = "OBSERVED",
  rightRail,
  children,
}: CustomerShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    platform: true,
    ecosystem: true,
    integrate: true,
    context: true,
    agentic: false,
    govern: true,
    infrastructure: false,
    developers: false,
    admin: false,
  });
  const [showProfile, setShowProfile] = useState(false);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="spine-root flex flex-col w-full h-screen min-h-[900px] overflow-hidden bg-[#F8FAFC] text-[#0F172A]">
      {/* 48px Global Top Bar */}
      <header className="h-12 shrink-0 border-b border-[#E2E8F0] bg-white px-3 flex items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-4 min-w-0">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <SpineLogoMark size={24} />
            <div className="flex items-baseline gap-1.5">
              <span className="text-[13px] font-bold tracking-tight text-[#0F172A]">
                SpineWorkspace
              </span>
              <span className="text-[10px] font-medium text-[#64748B] spine-mono">
                PLATFORM
              </span>
            </div>
          </div>

          <div className="h-4 w-px bg-[#E2E8F0] shrink-0" />

          {/* Surface Switcher */}
          <nav className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              className={`h-12 px-2.5 text-[12px] font-medium border-b-2 transition-colors ${
                activeTopTab === "platform"
                  ? "border-[#4F46E5] text-[#4F46E5]"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Platform
            </button>
            <button
              type="button"
              className={`h-12 px-2.5 text-[12px] font-medium border-b-2 transition-colors ${
                activeTopTab === "agentic"
                  ? "border-[#4F46E5] text-[#4F46E5]"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Agentic Home
            </button>
            <button
              type="button"
              className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-[#1E293B] bg-[#0F172A] px-2 py-1 text-[11px] font-medium text-[#E2E8F0] hover:bg-[#1E293B]"
              title="Staff Operator Console (separate boundary)"
            >
              <Terminal className="h-3 w-3 text-[#38BDF8]" />
              <span>Admin Console</span>
            </button>
          </nav>

          <div className="h-4 w-px bg-[#E2E8F0] shrink-0 hidden xl:block" />

          {/* Org > Workspace > Environment */}
          <button
            type="button"
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-[#334155] hover:border-[#CBD5E1] min-w-0"
          >
            <span className="font-medium text-[#0F172A] truncate">Acme Corp</span>
            <ChevronRight className="h-3 w-3 text-[#94A3B8] shrink-0" />
            <span className="truncate">Revenue Ops</span>
            <ChevronRight className="h-3 w-3 text-[#94A3B8] shrink-0" />
            <span className="rounded bg-[#ECFDF5] px-1.5 py-0.2 text-[10px] font-semibold text-[#059669] spine-mono">
              PROD
            </span>
            <ChevronDown className="h-3 w-3 text-[#94A3B8] shrink-0" />
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Cmd+K Search */}
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] text-[#64748B] hover:border-[#CBD5E1] w-48 justify-between"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Search className="h-3.5 w-3.5 text-[#94A3B8]" />
              <span>Search platform...</span>
            </span>
            <kbd className="rounded border border-[#E2E8F0] bg-white px-1 py-0.2 text-[10px] spine-mono text-[#64748B]">
              ⌘K
            </kbd>
          </button>

          {/* Gateway Health */}
          <div className="hidden xl:flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-1 text-[11px] font-medium text-[#059669] spine-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            <span>GW 7/7 · 2ms</span>
          </div>

          {/* Inbox */}
          <button
            type="button"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#475569] hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
            aria-label="Unified Inbox"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[9px] font-semibold text-white spine-mono">
              4
            </span>
          </button>

          {/* Help */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#475569] hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
            aria-label="Help"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {/* Avatar */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProfile((v) => !v)}
              className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white pl-1 pr-2 py-1 hover:bg-[#F8FAFC]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0F172A] text-[10px] font-semibold text-white">
                PN
              </span>
              <ChevronDown className="h-3 w-3 text-[#64748B]" />
            </button>
            {showProfile && (
              <div className="absolute right-0 mt-1.5 w-56 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-lg z-40">
                <div className="px-2 py-1.5 border-b border-[#E2E8F0]">
                  <div className="text-[12px] font-semibold text-[#0F172A]">
                    Priya Nair
                  </div>
                  <div className="text-[11px] text-[#64748B] spine-mono">
                    one-auth · tenant-admin
                  </div>
                </div>
                <div className="pt-1 text-[12px] text-[#334155]">
                  <div className="rounded-md px-2 py-1.5 hover:bg-[#F8FAFC] cursor-pointer">
                    Profile &amp; Preferences
                  </div>
                  <div className="rounded-md px-2 py-1.5 hover:bg-[#F8FAFC] cursor-pointer">
                    One Access Scope
                  </div>
                  <div className="rounded-md px-2 py-1.5 text-[#E11D48] hover:bg-[#FFF1F2] cursor-pointer">
                    Sign out
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main 3-Column Body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Collapsible Sidebar (256px / 64px) */}
        <aside
          className="shrink-0 border-r border-[#E2E8F0] bg-white flex flex-col transition-all duration-150"
          style={{ width: collapsed ? 64 : 256 }}
        >
          <div className="flex-1 overflow-y-auto spine-scroll py-2.5 px-2">
            {CUSTOMER_NAV_SECTIONS.map((section) => {
              const isOpen = openSections[section.id] ?? false;
              const hasActive = section.items.some((i) => i.id === activeNav);
              const showItems = collapsed || isOpen || hasActive;

              return (
                <div key={section.id} className="mb-2">
                  {!collapsed ? (
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold tracking-[0.06em] text-[#64748B] hover:text-[#0F172A]"
                    >
                      <span className="truncate">{section.label}</span>
                      {showItems ? (
                        <ChevronDown className="h-3 w-3 shrink-0" />
                      ) : (
                        <ChevronRight className="h-3 w-3 shrink-0" />
                      )}
                    </button>
                  ) : (
                    <div className="my-1.5 mx-2 h-px bg-[#E2E8F0]" />
                  )}

                  {showItems && (
                    <ul className="mt-0.5 space-y-0.5">
                      {section.items.map((item) => {
                        const Icon = item.icon;
                        const active = item.id === activeNav;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              title={item.label}
                              className={`w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12px] font-medium transition-colors ${
                                active
                                  ? "bg-[#EEF2FF] text-[#4F46E5]"
                                  : "text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                              } ${collapsed ? "justify-center" : "justify-between"}`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <Icon
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    active ? "text-[#4F46E5]" : "text-[#64748B]"
                                  }`}
                                />
                                {!collapsed && (
                                  <span className="truncate">{item.label}</span>
                                )}
                              </span>
                              {!collapsed && item.badge && (
                                <span className="rounded-full bg-[#FFFBEB] border border-[#FDE68A] px-1.5 py-0.2 text-[10px] font-semibold text-[#D97706] spine-mono">
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pinned Settings, Help, Collapse */}
          <div className="shrink-0 border-t border-[#E2E8F0] p-2 space-y-0.5 bg-white">
            <button
              type="button"
              className={`w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <Settings className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
              {!collapsed && <span>Settings</span>}
            </button>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                className={`flex-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] ${
                  collapsed ? "justify-center" : ""
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                {!collapsed && <span>Help &amp; Docs</span>}
              </button>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Center Workspace Content */}
        <main className="flex-1 min-w-0 overflow-y-auto spine-scroll bg-[#F8FAFC]">
          {children}
        </main>

        {/* 300px Right Rail */}
        <aside className="w-[300px] shrink-0 border-l border-[#E2E8F0] bg-[#F8FAFC] overflow-y-auto spine-scroll hidden xl:block">
          {rightRail ?? <DefaultRightRail />}
        </aside>
      </div>

      {/* 28px Bottom Status Bar */}
      <footer className="h-7 shrink-0 border-t border-[#E2E8F0] bg-[#0F172A] text-[#CBD5E1] px-3 flex items-center justify-between text-[10px] spine-mono">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[#34D399]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
            GATEWAY 7/7 · 2MS
          </span>
          <span className="text-[#475569]">|</span>
          <span className="text-[#E2E8F0]">MARKETPLACE SYNCED</span>
          <span className="text-[#475569]">|</span>
          <span className="inline-flex items-center gap-1 text-[#94A3B8]">
            <Clock className="h-2.5 w-2.5" />
            OBSERVED 4M AGO
          </span>
          <span className="text-[#475569]">|</span>
          <span className="rounded bg-[#1E293B] px-1.5 py-0.5 text-[#818CF8]">
            {verificationLevel}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="rounded bg-[#312E81] px-1.5 py-0.5 text-[#C7D2FE]">
            SAMPLE DATA
          </span>
          <span className="text-[#94A3B8]">
            2026-11-28.PLATFORM-RUNTIME.V1
          </span>
          <span className="text-[#64748B]">SHA e862a55</span>
        </div>
      </footer>
    </div>
  );
}
