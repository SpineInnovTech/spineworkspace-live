"use client";

import { useState } from "react";
import {
  Search,
  Plus,
  Plug,
  Unplug,
  RefreshCw,
  Settings,
  CheckCircle2,
  AlertCircle,
  Clock,
  Database,
  Mail,
  Calendar,
  MessageSquare,
  Headphones,
  Megaphone,
  HardDrive,
  Code2,
  BarChart3,
  CreditCard,
  FileText,
  Globe,
  MoreHorizontal,
  ChevronDown,
  Filter,
  Zap,
  ShieldCheck,
  XCircle,
} from "lucide-react";

/* ── Types ─────────────────────────────────────────────────────────── */

type ConnectorStatus = "connected" | "disconnected" | "syncing" | "needs_auth" | "error";

type ConnectorCategory =
  | "CRM"
  | "Email"
  | "Support"
  | "Calendar"
  | "Marketing"
  | "Storage"
  | "Messaging"
  | "Payments"
  | "Knowledge"
  | "Dev"
  | "Analytics";

interface Connector {
  id: string;
  name: string;
  category: ConnectorCategory;
  status: ConnectorStatus;
  lastSync: string | null;
  entitiesSynced: number;
  totalEntities: number;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  description: string;
  aiSignal?: string;
  aiSignalType?: "info" | "warning" | "success";
}

/* ── Mock Data ─────────────────────────────────────────────────────── */

const connectors: Connector[] = [
  {
    id: "hubspot",
    name: "HubSpot",
    category: "CRM",
    status: "connected",
    lastSync: "2 min ago",
    entitiesSynced: 1240,
    totalEntities: 1240,
    icon: Database,
    iconColor: "text-[#FF7A59]",
    iconBg: "bg-[#FFF0EB]",
    description: "Contacts, companies, deals, tickets",
    aiSignal: "3 new high-intent leads detected",
    aiSignalType: "success",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    category: "CRM",
    status: "connected",
    lastSync: "15 min ago",
    entitiesSynced: 8921,
    totalEntities: 8921,
    icon: Database,
    iconColor: "text-[#00A1E0]",
    iconBg: "bg-[#E8F7FC]",
    description: "Accounts, opportunities, contacts, cases",
    aiSignal: "Opportunity stage mismatch detected",
    aiSignalType: "warning",
  },
  {
    id: "gmail",
    name: "Gmail",
    category: "Email",
    status: "connected",
    lastSync: "1 min ago",
    entitiesSynced: 45230,
    totalEntities: 45230,
    icon: Mail,
    iconColor: "text-[#EA4335]",
    iconBg: "bg-[#FCE8E6]",
    description: "Emails, threads, labels, attachments",
    aiSignal: "12 unread from priority contacts",
    aiSignalType: "info",
  },
  {
    id: "zendesk",
    name: "Zendesk",
    category: "Support",
    status: "connected",
    lastSync: "5 min ago",
    entitiesSynced: 3402,
    totalEntities: 3402,
    icon: Headphones,
    iconColor: "text-[#03363D]",
    iconBg: "bg-[#E8F0F2]",
    description: "Tickets, agents, macros, satisfaction",
    aiSignal: "SLA breach risk on 4 tickets",
    aiSignalType: "warning",
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    category: "Calendar",
    status: "connected",
    lastSync: "Just now",
    entitiesSynced: 156,
    totalEntities: 156,
    icon: Calendar,
    iconColor: "text-[#4285F4]",
    iconBg: "bg-[#E8F0FE]",
    description: "Events, attendees, rooms, reminders",
    aiSignal: "2 conflicts detected next week",
    aiSignalType: "warning",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    category: "Marketing",
    status: "disconnected",
    lastSync: null,
    entitiesSynced: 0,
    totalEntities: 0,
    icon: Megaphone,
    iconColor: "text-[#FFE01B]",
    iconBg: "bg-[#FFFBE6]",
    description: "Audiences, campaigns, automation",
  },
  {
    id: "slack",
    name: "Slack",
    category: "Messaging",
    status: "connected",
    lastSync: "30 sec ago",
    entitiesSynced: 8901,
    totalEntities: 8901,
    icon: MessageSquare,
    iconColor: "text-[#4A154B]",
    iconBg: "bg-[#F3E8F5]",
    description: "Messages, channels, users, threads",
    aiSignal: "3 action items from #sales",
    aiSignalType: "success",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    category: "Storage",
    status: "needs_auth",
    lastSync: "3 days ago",
    entitiesSynced: 1240,
    totalEntities: 5600,
    icon: HardDrive,
    iconColor: "text-[#34A853]",
    iconBg: "bg-[#E8F5E9]",
    description: "Files, folders, permissions, versions",
  },
  {
    id: "notion",
    name: "Notion",
    category: "Knowledge",
    status: "connected",
    lastSync: "8 min ago",
    entitiesSynced: 342,
    totalEntities: 342,
    icon: FileText,
    iconColor: "text-[#000000]",
    iconBg: "bg-[#F3F4F6]",
    description: "Pages, databases, blocks, comments",
    aiSignal: "New meeting notes need tagging",
    aiSignalType: "info",
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "Payments",
    status: "connected",
    lastSync: "10 min ago",
    entitiesSynced: 5600,
    totalEntities: 5600,
    icon: CreditCard,
    iconColor: "text-[#635BFF]",
    iconBg: "bg-[#F0EFFE]",
    description: "Customers, invoices, subscriptions, charges",
    aiSignal: "Subscription churn risk: 2 accounts",
    aiSignalType: "warning",
  },
  {
    id: "intercom",
    name: "Intercom",
    category: "Support",
    status: "syncing",
    lastSync: "In progress",
    entitiesSynced: 890,
    totalEntities: 1200,
    icon: MessageSquare,
    iconColor: "text-[#1F8DED]",
    iconBg: "bg-[#E8F4FD]",
    description: "Conversations, contacts, companies, articles",
  },
  {
    id: "jira",
    name: "Jira",
    category: "Dev",
    status: "disconnected",
    lastSync: null,
    entitiesSynced: 0,
    totalEntities: 0,
    icon: Code2,
    iconColor: "text-[#0052CC]",
    iconBg: "bg-[#E8F0FE]",
    description: "Issues, projects, sprints, epics",
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    category: "Analytics",
    status: "connected",
    lastSync: "1 hour ago",
    entitiesSynced: 45,
    totalEntities: 45,
    icon: BarChart3,
    iconColor: "text-[#E37400]",
    iconBg: "bg-[#FFF3E0]",
    description: "Sessions, conversions, audiences, events",
    aiSignal: "Traffic spike detected +127%",
    aiSignalType: "success",
  },
  {
    id: "apollo",
    name: "Apollo.io",
    category: "CRM",
    status: "connected",
    lastSync: "45 min ago",
    entitiesSynced: 5600,
    totalEntities: 5600,
    icon: Globe,
    iconColor: "text-[#2563EB]",
    iconBg: "bg-[#EFF6FF]",
    description: "Contacts, sequences, engagements",
    aiSignal: "5 personas enriched with firmographics",
    aiSignalType: "success",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    category: "Storage",
    status: "error",
    lastSync: "Failed 2h ago",
    entitiesSynced: 300,
    totalEntities: 1200,
    icon: HardDrive,
    iconColor: "text-[#0061FF]",
    iconBg: "bg-[#E8F0FE]",
    description: "Files, shared links, team folders",
  },
];

const categories = [
  "All",
  "CRM",
  "Email",
  "Support",
  "Calendar",
  "Marketing",
  "Storage",
  "Messaging",
  "Payments",
  "Knowledge",
  "Dev",
  "Analytics",
] as const;

const categoryIcons: Record<string, React.ElementType> = {
  CRM: Database,
  Email: Mail,
  Support: Headphones,
  Calendar: Calendar,
  Marketing: Megaphone,
  Storage: HardDrive,
  Messaging: MessageSquare,
  Payments: CreditCard,
  Knowledge: FileText,
  Dev: Code2,
  Analytics: BarChart3,
};

/* ── Helpers ─────────────────────────────────────────────────────────── */

function getStatusConfig(status: ConnectorStatus) {
  switch (status) {
    case "connected":
      return {
        label: "Connected",
        dot: "bg-[#10B981]",
        badgeBg: "bg-[#F0FDF4]",
        badgeText: "text-[#10B981]",
        badgeBorder: "border-[#A7F3D0]",
        icon: CheckCircle2,
      };
    case "disconnected":
      return {
        label: "Disconnected",
        dot: "bg-[#9CA3AF]",
        badgeBg: "bg-[#F3F4F6]",
        badgeText: "text-[#6B7280]",
        badgeBorder: "border-[#E5E7EB]",
        icon: XCircle,
      };
    case "syncing":
      return {
        label: "Syncing",
        dot: "bg-[#2563EB]",
        badgeBg: "bg-[#EFF6FF]",
        badgeText: "text-[#2563EB]",
        badgeBorder: "border-[#BFDBFE]",
        icon: RefreshCw,
      };
    case "needs_auth":
      return {
        label: "Needs Auth",
        dot: "bg-[#F59E0B]",
        badgeBg: "bg-[#FFFBEB]",
        badgeText: "text-[#F59E0B]",
        badgeBorder: "border-[#FDE68A]",
        icon: AlertCircle,
      };
    case "error":
      return {
        label: "Error",
        dot: "bg-[#EF4444]",
        badgeBg: "bg-[#FEF2F2]",
        badgeText: "text-[#EF4444]",
        badgeBorder: "border-[#FECACA]",
        icon: XCircle,
      };
  }
}

function getAiSignalColor(type: "info" | "warning" | "success") {
  switch (type) {
    case "info":
      return "bg-[#2563EB]";
    case "warning":
      return "bg-[#F59E0B]";
    case "success":
      return "bg-[#10B981]";
  }
}

/* ── Component ─────────────────────────────────────────────────────── */

export default function ConnectorsPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [connectorList, setConnectorList] = useState(connectors);
  const [sortBy, setSortBy] = useState<"name" | "status" | "lastSync">("name");
  const [showSortMenu, setShowSortMenu] = useState(false);

  const filtered = connectorList.filter((c) => {
    if (activeCategory !== "All" && c.category !== activeCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "status") {
      const order = { connected: 0, syncing: 1, needs_auth: 2, error: 3, disconnected: 4 };
      return order[a.status] - order[b.status];
    }
    return 0;
  });

  const stats = {
    total: connectorList.length,
    connected: connectorList.filter((c) => c.status === "connected").length,
    syncing: connectorList.filter((c) => c.status === "syncing").length,
    needsAttention: connectorList.filter((c) => c.status === "needs_auth" || c.status === "error").length,
  };

  const aiSignals = connectorList.filter((c) => c.aiSignal).length;

  function toggleConnect(id: string) {
    setConnectorList((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.status === "connected") {
          return { ...c, status: "disconnected" as const, lastSync: null };
        }
        if (c.status === "disconnected" || c.status === "needs_auth" || c.status === "error") {
          return { ...c, status: "connected" as const, lastSync: "Just now" };
        }
        return c;
      })
    );
  }

  function triggerSync(id: string) {
    setConnectorList((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.status === "connected") {
          return { ...c, status: "syncing" as const, lastSync: "In progress" };
        }
        return c;
      })
    );
    setTimeout(() => {
      setConnectorList((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status: "connected" as const, lastSync: "Just now" } : c
        )
      );
    }, 2500);
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* ── Page Header ───────────────────────────────────────────── */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">Connectors</h1>
            {aiSignals > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                <Zap className="w-3 h-3" />
                {aiSignals} AI signals
              </span>
            )}
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors">
            <Plus className="w-4 h-4" />
            Add Connector
          </button>
        </div>
        <p className="text-[14px] text-[#6B7280]">
          Connect your tools to unify data across your workspace
        </p>
      </div>

      {/* ── Stats Cards ─────────────────────────────────────────────── */}
      <div className="px-6 mb-5">
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Total Connectors</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{stats.total}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F3F4F6] flex items-center justify-center">
                <Plug className="w-5 h-5 text-[#6B7280]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Connected</p>
                <p className="text-[28px] font-bold text-[#10B981] leading-tight">{stats.connected}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Syncing</p>
                <p className="text-[28px] font-bold text-[#2563EB] leading-tight">{stats.syncing}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-[#2563EB]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Needs Attention</p>
                <p className="text-[28px] font-bold text-[#F59E0B] leading-tight">{stats.needsAttention}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#FFFBEB] flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-[#F59E0B]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">AI Signals</p>
                <p className="text-[28px] font-bold text-[#7C3AED] leading-tight">{aiSignals}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] flex items-center justify-center">
                <Zap className="w-5 h-5 text-[#7C3AED]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Search + Filters ────────────────────────────────────────── */}
      <div className="px-6 mb-4 flex items-center gap-4">
        <div className="relative w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search connectors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
          />
        </div>

        <div className="flex-1 overflow-x-auto">
          <div className="flex items-center gap-2">
            {categories.map((cat) => {
              const CatIcon = categoryIcons[cat] || Plug;
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-lg transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-[#2563EB] text-white"
                      : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151]"
                  }`}
                >
                  {cat !== "All" && <CatIcon className="w-3.5 h-3.5" />}
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowSortMenu(!showSortMenu)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-lg bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors"
          >
            <Filter className="w-3.5 h-3.5" />
            Sort
            <ChevronDown className="w-3 h-3" />
          </button>
          {showSortMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-[#E5E7EB] rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.08)] z-10 py-1">
              {(["name", "status", "lastSync"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSortBy(s);
                    setShowSortMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-[13px] hover:bg-[#F9FAFB] transition-colors ${
                    sortBy === s ? "text-[#2563EB] font-medium" : "text-[#6B7280]"
                  }`}
                >
                  {s === "lastSync" ? "Last Sync" : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Connector Grid ──────────────────────────────────────────── */}
      <div className="px-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {sorted.map((connector) => {
            const status = getStatusConfig(connector.status);
            const StatusIcon = status.icon;
            const syncProgress =
              connector.totalEntities > 0
                ? Math.round((connector.entitiesSynced / connector.totalEntities) * 100)
                : 0;

            return (
              <div
                key={connector.id}
                className="group bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] transition-all duration-150"
              >
                {/* Header Row */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg ${connector.iconBg} flex items-center justify-center`}
                    >
                      <connector.icon className={`w-5 h-5 ${connector.iconColor}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[15px] font-semibold text-[#1F2937]">
                          {connector.name}
                        </h3>
                        {/* AI Ambient Signal Dot */}
                        {connector.aiSignal && connector.aiSignalType && (
                          <span
                            className={`w-2 h-2 rounded-full ${getAiSignalColor(connector.aiSignalType)} animate-pulse`}
                            title={connector.aiSignal}
                          />
                        )}
                      </div>
                      <p className="text-[12px] text-[#9CA3AF] mt-0.5">{connector.description}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full ${status.badgeBg} ${status.badgeText} border ${status.badgeBorder}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                    {status.label}
                  </span>
                </div>

                {/* AI Signal Banner */}
                {connector.aiSignal && (
                  <div className="mb-3 px-3 py-2 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span className="text-[12px] text-[#6B7280]">{connector.aiSignal}</span>
                  </div>
                )}

                {/* Sync Progress */}
                {connector.status !== "disconnected" && connector.totalEntities > 0 && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[12px] text-[#9CA3AF]">Entities synced</span>
                      <span className="text-[12px] font-medium text-[#1F2937]">
                        {connector.entitiesSynced.toLocaleString()} /{" "}
                        {connector.totalEntities.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          connector.status === "syncing"
                            ? "bg-[#2563EB] animate-pulse"
                            : connector.status === "error"
                            ? "bg-[#EF4444]"
                            : "bg-[#10B981]"
                        }`}
                        style={{ width: `${syncProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Last Sync + Entities Row */}
                <div className="flex items-center gap-4 mb-4">
                  {connector.lastSync && (
                    <div className="flex items-center gap-1.5 text-[12px] text-[#9CA3AF]">
                      <Clock className="w-3.5 h-3.5" />
                      {connector.lastSync}
                    </div>
                  )}
                  {connector.status === "connected" && (
                    <div className="flex items-center gap-1.5 text-[12px] text-[#9CA3AF]">
                      <Database className="w-3.5 h-3.5" />
                      {connector.entitiesSynced.toLocaleString()} entities
                    </div>
                  )}
                  {connector.status === "syncing" && (
                    <div className="flex items-center gap-1.5 text-[12px] text-[#2563EB]">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Syncing now...
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  {connector.status === "connected" && (
                    <>
                      <button
                        onClick={() => triggerSync(connector.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Sync
                      </button>
                      <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#374151] transition-colors">
                        <Settings className="w-3.5 h-3.5" />
                        Configure
                      </button>
                      <button
                        onClick={() => toggleConnect(connector.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#F3F4F6] text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#EF4444] transition-colors"
                      >
                        <Unplug className="w-3.5 h-3.5" />
                        Disconnect
                      </button>
                    </>
                  )}
                  {(connector.status === "disconnected" || connector.status === "error") && (
                    <button
                      onClick={() => toggleConnect(connector.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors"
                    >
                      <Plug className="w-3.5 h-3.5" />
                      Connect
                    </button>
                  )}
                  {connector.status === "needs_auth" && (
                    <button
                      onClick={() => toggleConnect(connector.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#FFFBEB] text-[#F59E0B] hover:bg-[#FEF3C7] border border-[#FDE68A] transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Re-authenticate
                    </button>
                  )}
                  {connector.status === "syncing" && (
                    <button
                      disabled
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md bg-[#F3F4F6] text-[#9CA3AF] cursor-not-allowed"
                    >
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Syncing...
                    </button>
                  )}
                  <button className="ml-auto p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#9CA3AF] hover:text-[#6B7280] transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {sorted.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-4">
              <Plug className="w-8 h-8 text-[#9CA3AF]" />
            </div>
            <p className="text-[16px] text-[#6B7280] mb-2">No connectors found</p>
            <p className="text-[13px] text-[#9CA3AF] mb-4">
              Try adjusting your filters or search query
            </p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Connector
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
