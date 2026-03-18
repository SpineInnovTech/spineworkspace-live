import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { connector, getApiBaseUrl } from "../lib/api-client";
import {
  Plug,
  Check,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Search,
  Settings,
  Clock,
  Zap,
  ExternalLink,
  Plus,
  X,
  ChevronRight,
  Database,
  Brain,
  Bot,
  Layers,
  Activity,
  Shield,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";

interface Integration {
  id: string;
  name: string;
  logo: string;
  category: string;
  status: "connected" | "available" | "error" | "syncing";
  lastSync?: string;
  entitiesSynced?: number;
  description: string;
  color: string;
  /** false = OAuth not yet wired; show "Coming soon" */
  authReady?: boolean;
  departments?: string[];
  industries?: string[];
}

/** Fallback list when catalog API is not available (e.g. no API base URL). */
const FALLBACK_INTEGRATIONS: Integration[] = [
  {
    id: "salesforce",
    name: "Salesforce",
    logo: "☁️",
    category: "CRM",
    status: "available",
    description: "Accounts, Contacts, Opportunities",
    color: "bg-blue-500",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    logo: "🧡",
    category: "CRM",
    status: "available",
    description: "Contacts, Deals, Companies",
    color: "bg-orange-500",
  },
  {
    id: "slack",
    name: "Slack",
    logo: "💬",
    category: "Communication",
    status: "available",
    description: "Messages, Channels",
    color: "bg-purple-500",
  },
  {
    id: "zendesk",
    name: "Zendesk",
    logo: "🎧",
    category: "Support",
    status: "available",
    description: "Tickets, Agents",
    color: "bg-emerald-500",
  },
  {
    id: "stripe",
    name: "Stripe",
    logo: "💳",
    category: "Billing",
    status: "available",
    description: "Subscriptions, Payments",
    color: "bg-indigo-500",
  },
  {
    id: "jira",
    name: "Jira",
    logo: "🔵",
    category: "Engineering",
    status: "available",
    description: "Issues, Sprints",
    color: "bg-blue-600",
  },
  {
    id: "notion",
    name: "Notion",
    logo: "📝",
    category: "Productivity",
    status: "available",
    description: "Pages, Databases",
    color: "bg-gray-700",
  },
  {
    id: "github",
    name: "GitHub",
    logo: "🐙",
    category: "Engineering",
    status: "available",
    description: "Repos, PRs, Issues",
    color: "bg-gray-800",
  },
];

const STATUS_CONFIG = {
  connected: {
    label: "Connected",
    color: "bg-emerald-500",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50",
  },
  syncing: {
    label: "Syncing",
    color: "bg-amber-500",
    textColor: "text-amber-700",
    bgColor: "bg-amber-50",
  },
  error: { label: "Error", color: "bg-red-500", textColor: "text-red-700", bgColor: "bg-red-50" },
  available: {
    label: "Available",
    color: "bg-gray-300",
    textColor: "text-gray-600",
    bgColor: "bg-gray-50",
  },
};

const DOMAIN_TO_COLOR: Record<string, string> = {
  crm: "bg-blue-500",
  support: "bg-emerald-500",
  finance: "bg-indigo-500",
  communication: "bg-purple-500",
  marketing: "bg-pink-500",
  analytics: "bg-violet-500",
  engineering: "bg-blue-600",
  productivity: "bg-gray-600",
  commerce: "bg-amber-500",
  compliance: "bg-slate-600",
  ai: "bg-violet-600",
};
const DOMAIN_TO_LOGO: Record<string, string> = {
  crm: "☁️",
  support: "🎧",
  finance: "💳",
  communication: "💬",
  marketing: "📣",
  analytics: "📊",
  engineering: "🔧",
  productivity: "📝",
  commerce: "🛒",
  compliance: "📋",
  ai: "🤖",
};

const DEPARTMENT_OPTIONS = [
  "Sales",
  "Marketing",
  "RevOps",
  "Customer Success",
  "Support",
  "Engineering",
  "Product",
  "Finance",
  "Legal",
  "HR",
  "Supply Chain",
  "Service Operations",
] as const;
const INDUSTRY_OPTIONS = [
  "SaaS / Technology",
  "Professional Services",
  "Healthcare",
  "Education",
  "Manufacturing",
  "Automotive",
  "Retail / Commerce",
  "Financial Services",
  "Logistics",
  "Media",
  "Public Sector",
] as const;

export function IntegrationsHub() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "connected" | "available">("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");
  const [industryFilter, setIndustryFilter] = useState<string>("");
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [integrations, setIntegrations] = useState<Integration[]>(FALLBACK_INTEGRATIONS);
  const [connecting, setConnecting] = useState<string | null>(null);

  const apiConfigured = !!getApiBaseUrl();

  useEffect(() => {
    if (!apiConfigured) return;
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) return;
    Promise.all([
      connector.catalog().catch(() => ({ connectors: [] })),
      connector.listOAuth().catch(() => ({ connectors: [] })),
    ])
      .then(([catalogRes, listRes]) => {
        const catalog = catalogRes?.connectors ?? [];
        const list = listRes?.connectors ?? (Array.isArray(listRes) ? listRes : []);
        const fromCatalog: Integration[] =
          catalog.length > 0
            ? catalog.map(
                (c: {
                  id: string;
                  name: string;
                  domain: string;
                  category: string;
                  authReady?: boolean;
                  departments?: string[];
                  industries?: string[];
                }) => ({
                  id: c.id,
                  name: c.name,
                  logo: DOMAIN_TO_LOGO[c.domain] ?? "🔌",
                  category: c.category || c.domain,
                  status: "available" as const,
                  description: "",
                  color: DOMAIN_TO_COLOR[c.domain] ?? "bg-gray-500",
                  authReady: c.authReady !== false,
                  departments: c.departments,
                  industries: c.industries,
                })
              )
            : FALLBACK_INTEGRATIONS;
        setIntegrations((prev) => {
          const source = fromCatalog.length > 0 ? fromCatalog : prev;
          return source.map((p) => {
            const provider = p.id;
            const conn = list.find(
              (c: any) => (c.provider || "").toLowerCase() === provider.toLowerCase()
            );
            if (!conn) return p;
            const st = (conn.status || "").toLowerCase();
            return {
              ...p,
              status:
                st === "connected" || st === "syncing"
                  ? st
                  : st === "error"
                    ? "error"
                    : "available",
              lastSync: conn.last_sync_at ? "Synced" : (conn as any).lastSync || p.lastSync,
              entitiesSynced:
                (conn as any).metadata?.entitiesSynced ??
                (conn as any).entitiesSynced ??
                p.entitiesSynced,
            };
          });
        });
      })
      .catch(() => {});
  }, [apiConfigured]);

  const handleConnect = async (integration: Integration) => {
    if (integration.status !== "available" || !apiConfigured) return;
    if (integration.authReady === false) return; // Coming soon — no action
    const provider = integration.id;
    setConnecting(integration.id);
    try {
      const res = await connector.authorize(provider);
      if (res.authUrl) window.location.href = res.authUrl;
      else if (res.message) window.alert(res.message);
    } catch {
      // no-op
    } finally {
      setConnecting(null);
    }
  };

  const filtered = integrations.filter((i) => {
    const matchSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "connected"
        ? ["connected", "syncing", "error"].includes(i.status)
        : i.status === "available");
    const matchDept =
      !departmentFilter || (i.departments && i.departments.includes(departmentFilter));
    const matchIndustry =
      !industryFilter || (i.industries && i.industries.includes(industryFilter));
    return matchSearch && matchFilter && matchDept && matchIndustry;
  });

  const connectedCount = integrations.filter((i) => i.status !== "available").length;
  const totalSynced = integrations.reduce((s, i) => s + (i.entitiesSynced || 0), 0);

  return (
    <ScrollArea className="h-full">
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations & Data Sync</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Connect your tools. IntegrateWise unifies them into a single intelligent operating
            system.
          </p>
        </div>

        {/* Architecture Planes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Card className="border-none shadow-sm bg-gradient-to-br from-[#3F5185] to-[#1E2A4A] text-white overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
            <CardContent className="p-4 relative">
              <Database className="absolute -right-2 -bottom-2 w-16 h-16 opacity-5 group-hover:opacity-10 transition-opacity" />
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-4 h-4 text-white/80" />
                <h3 className="text-sm font-bold">Truth (Structured SSOT)</h3>
              </div>
              <p className="text-[10px] text-white/60 mb-3">
                Product catalog, customer data, order history, employee records — canonical entities
                with provenance.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-bold">Healthy</span>
                </div>
                <span className="text-[10px] text-white/40">
                  {(totalSynced / 1000).toFixed(1)}K entities
                </span>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-gradient-to-br from-[#7B5EA7] to-[#5A3F8A] text-white overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
            <CardContent className="p-4 relative">
              <Layers className="absolute -right-2 -bottom-2 w-16 h-16 opacity-5 group-hover:opacity-10 transition-opacity" />
              <div className="flex items-center gap-2 mb-2">
                <Layers className="w-4 h-4 text-white/80" />
                <h3 className="text-sm font-bold">Context (Evidence Artifacts)</h3>
              </div>
              <p className="text-[10px] text-white/60 mb-3">
                Emails, docs, chats, meeting notes — semantic evidence with relationship mapping and
                situational awareness.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-bold">10 Contexts Active</span>
                </div>
                <span className="text-[10px] text-white/40">Dual-lens</span>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-gradient-to-br from-[#F54476] to-[#C53560] text-white overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
            <CardContent className="p-4 relative">
              <Bot className="absolute -right-2 -bottom-2 w-16 h-16 opacity-5 group-hover:opacity-10 transition-opacity" />
              <div className="flex items-center gap-2 mb-2">
                <Bot className="w-4 h-4 text-white/80" />
                <h3 className="text-sm font-bold">IQ Hub (AI Session Memory)</h3>
              </div>
              <p className="text-[10px] text-white/60 mb-3">
                AI conversations, human corrections, temporal context, and model tuning — all
                feeding the intelligence loop.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-bold">5 Insights Ready</span>
                </div>
                <span className="text-[10px] text-white/40">Governance Gated</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Accelerators */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { label: "Sync All", icon: RefreshCw, desc: "Force re-sync all sources" },
            { label: "Schema Audit", icon: Shield, desc: "Check for drift" },
            { label: "Data Health", icon: Activity, desc: "Full diagnostics" },
            { label: "Add Source", icon: Plus, desc: "Connect new tool" },
          ].map((accel, i) => (
            <button
              key={i}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary/50 hover:bg-secondary border border-transparent hover:border-border transition-all text-left group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#3F5185]/10 flex items-center justify-center group-hover:bg-[#3F5185]/20 transition-colors">
                <accel.icon className="w-4 h-4 text-[#3F5185]" />
              </div>
              <div>
                <div className="text-xs font-semibold">{accel.label}</div>
                <div className="text-[9px] text-muted-foreground">{accel.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Plug className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{connectedCount}</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Connected
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(totalSynced / 1000).toFixed(1)}K</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Entities Synced
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">&lt; 5 min</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold">
                  Avg Sync Delay
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"
              aria-hidden
            />
            <Input
              placeholder="Search integrations..."
              className="pl-8 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search integrations"
            />
          </div>
          <select
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="">All departments</option>
            {DEPARTMENT_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            aria-label="Filter by industry"
          >
            <option value="">All industries</option>
            {INDUSTRY_OPTIONS.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
          <div className="flex gap-1">
            {(["all", "connected", "available"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${filter === f ? "bg-[#3F5185] text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
              >
                {f === "all" ? "All" : f === "connected" ? "Connected" : "Available"}
              </button>
            ))}
          </div>
        </div>

        {/* Integration Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((integration) => {
            const statusCfg = STATUS_CONFIG[integration.status];
            return (
              <motion.div
                key={integration.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card
                  className={`border shadow-sm hover:shadow-md transition-all cursor-pointer group ${integration.status === "error" ? "border-red-200" : ""}`}
                  onClick={() => setSelectedIntegration(integration)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl ${integration.color} flex items-center justify-center text-white text-lg`}
                        >
                          {integration.logo}
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm">{integration.name}</h3>
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">
                            {integration.category}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusCfg.bgColor} ${statusCfg.textColor}`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${statusCfg.color} ${integration.status === "syncing" ? "animate-pulse" : ""}`}
                        />
                        {statusCfg.label}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {integration.description}
                    </p>
                    {integration.status !== "available" ? (
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {integration.lastSync}
                        </span>
                        <span className="font-bold text-foreground">
                          {integration.entitiesSynced?.toLocaleString()} entities
                        </span>
                      </div>
                    ) : integration.authReady === false ? (
                      <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-muted/60 text-[10px] font-medium text-muted-foreground">
                        Coming soon
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full text-xs h-7 gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConnect(integration);
                        }}
                        disabled={connecting === integration.id || !apiConfigured}
                      >
                        <Plus className="w-3 h-3" />{" "}
                        {connecting === integration.id ? "Connecting…" : "Connect"}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Detail Drawer */}
        <AnimatePresence>
          {selectedIntegration && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
              onClick={() => setSelectedIntegration(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-card rounded-2xl shadow-2xl border w-full max-w-lg mx-4 p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl ${selectedIntegration.color} flex items-center justify-center text-white text-xl`}
                    >
                      {selectedIntegration.logo}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold">{selectedIntegration.name}</h2>
                      <span className="text-xs text-muted-foreground">
                        {selectedIntegration.category}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedIntegration(null)}
                    className="p-1 rounded-md hover:bg-secondary"
                    aria-label="Close"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {selectedIntegration.description}
                </p>
                {selectedIntegration.status !== "available" && (
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        Entities
                      </div>
                      <div className="text-lg font-bold">
                        {selectedIntegration.entitiesSynced?.toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">
                        Last Sync
                      </div>
                      <div className="text-lg font-bold">{selectedIntegration.lastSync}</div>
                    </div>
                  </div>
                )}
                <div className="space-y-2 mb-4">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground">
                    What gets synced
                  </h4>
                  {selectedIntegration.description.split(", ").map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      {item}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  {selectedIntegration.authReady === false ? (
                    <div className="flex-1 py-2 rounded-lg bg-muted text-center text-sm text-muted-foreground">
                      OAuth not yet configured for this connector. Coming soon.
                    </div>
                  ) : selectedIntegration.status === "available" ? (
                    <Button
                      className="flex-1 bg-[#3F5185] hover:bg-[#2E3D66]"
                      onClick={() => handleConnect(selectedIntegration)}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Connect {selectedIntegration.name}
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" className="flex-1">
                        <RefreshCw className="w-4 h-4 mr-1" />
                        Re-sync
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ScrollArea>
  );
}
