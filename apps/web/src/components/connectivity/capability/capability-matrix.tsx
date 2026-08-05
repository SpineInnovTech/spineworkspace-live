"use client";

import { useState, useMemo } from "react";
import {
  Check,
  X,
  Shield,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Search,
  Filter,
  Zap,
  Database,
  Brain,
  Users,
  Lock,
  Eye,
  RefreshCw,
  ArrowRight,
  Layers,
  Activity,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

// ---------------------------------------------------------------------------
// Local type definitions (mirrors @integratewise/contracts for frontend use)
// ---------------------------------------------------------------------------

export interface CapabilityProvider {
  id: string;
  name: string;
  type: "connector" | "agent" | "mcp" | "internal";
  status: "active" | "deprecated" | "experimental";
  config?: Record<string, unknown>;
}

export interface PlatformCapability {
  id: string;
  name: string;
  description: string;
  subjectTypes: string[];
  operation: string;
  providers: CapabilityProvider[];
  channels: {
    web: boolean; platform: boolean; plugin: boolean; mcp: boolean;
    agent: boolean; automation: boolean; sdk: boolean; api: boolean;
  };
  inputSchema: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  permissions: string[];
  requiredScopes: string[];
  governance: {
    risk: "low" | "medium" | "high" | "critical";
    approvalPolicy?: string;
    auditRequired: boolean;
  };
  spine: {
    entityType?: string;
    reconciliationMode?: "none" | "read" | "write" | "bidirectional";
  };
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ChannelKey = "web" | "platform" | "plugin" | "mcp" | "agent" | "automation" | "sdk" | "api";

interface CapabilityMatrixRow extends PlatformCapability {
  _category?: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const CHANNELS: { key: ChannelKey; label: string; icon: React.ReactNode }[] = [
  { key: "web", label: "Web", icon: <Layers className="size-3" /> },
  { key: "platform", label: "Platform", icon: <Database className="size-3" /> },
  { key: "plugin", label: "Plugin", icon: <Zap className="size-3" /> },
  { key: "mcp", label: "MCP", icon: <Brain className="size-3" /> },
  { key: "agent", label: "Agent", icon: <Users className="size-3" /> },
  { key: "automation", label: "Auto", icon: <RefreshCw className="size-3" /> },
  { key: "sdk", label: "SDK", icon: <Activity className="size-3" /> },
  { key: "api", label: "API", icon: <ArrowRight className="size-3" /> },
];

const RISK_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  low: { label: "Low", color: "text-iw-forest-bright", bg: "bg-iw-forest-bright/10" },
  medium: { label: "Medium", color: "text-amber-600", bg: "bg-amber-500/10" },
  high: { label: "High", color: "text-orange-600", bg: "bg-orange-500/10" },
  critical: { label: "Critical", color: "text-red-600", bg: "bg-red-500/10" },
};

const PROVIDER_STATUS_CONFIG: Record<string, { dot: string; text: string }> = {
  active: { dot: "bg-iw-forest-bright", text: "text-iw-forest-bright" },
  deprecated: { dot: "bg-amber-400", text: "text-amber-600" },
  experimental: { dot: "bg-blue-400", text: "text-blue-600" },
};

const RECONCILIATION_LABELS: Record<string, string> = {
  none: "None",
  read: "Read-Only",
  write: "Write",
  bidirectional: "Bi-Directional",
};

// ---------------------------------------------------------------------------
// Sample data (used when no data prop provided)
// ---------------------------------------------------------------------------

const SAMPLE_CAPABILITIES: PlatformCapability[] = [
  {
    id: "sync-contacts", name: "Sync Contacts",
    description: "Synchronize contact records between platforms",
    subjectTypes: ["Contact", "Lead"], operation: "sync",
    providers: [
      { id: "hubspot", name: "HubSpot", type: "connector", status: "active" },
      { id: "salesforce", name: "Salesforce", type: "connector", status: "active" },
    ],
    channels: { web: true, platform: true, plugin: true, mcp: false, agent: false, automation: true, sdk: true, api: true },
    inputSchema: {}, permissions: ["contacts:read", "contacts:write"], requiredScopes: ["crm.sync"],
    governance: { risk: "medium", approvalPolicy: "manager_approval", auditRequired: true },
    spine: { entityType: "Contact", reconciliationMode: "bidirectional" },
  },
  {
    id: "deploy-workflow", name: "Deploy Workflow",
    description: "Deploy automated workflows to production environment",
    subjectTypes: ["Workflow", "Pipeline"], operation: "deploy",
    providers: [
      { id: "github-actions", name: "GitHub Actions", type: "internal", status: "active" },
      { id: "vercel", name: "Vercel", type: "connector", status: "active" },
    ],
    channels: { web: true, platform: true, plugin: false, mcp: false, agent: true, automation: true, sdk: false, api: true },
    inputSchema: {}, permissions: ["workflows:deploy"], requiredScopes: ["pipeline.deploy", "env.production"],
    governance: { risk: "high", approvalPolicy: "admin_only", auditRequired: true },
    spine: { entityType: "Pipeline", reconciliationMode: "write" },
  },
  {
    id: "query-knowledge", name: "Query Knowledge Base",
    description: "Search and retrieve contextual knowledge from the knowledge graph",
    subjectTypes: ["Document", "Memory", "Context"], operation: "query",
    providers: [
      { id: "rag-engine", name: "RAG Engine", type: "mcp", status: "active" },
      { id: "vector-store", name: "Vector Store", type: "internal", status: "active" },
    ],
    channels: { web: true, platform: true, plugin: true, mcp: true, agent: true, automation: true, sdk: true, api: true },
    inputSchema: {}, permissions: ["knowledge:read"], requiredScopes: ["knowledge.query"],
    governance: { risk: "low", auditRequired: false },
    spine: { entityType: "Document", reconciliationMode: "read" },
  },
  {
    id: "execute-twin-action", name: "Execute Twin Action",
    description: "Execute an action through the Silent Twin after governance approval",
    subjectTypes: ["Action", "Delegation"], operation: "execute",
    providers: [
      { id: "twin-runtime", name: "Twin Runtime", type: "agent", status: "active" },
      { id: "approval-gateway", name: "Approval Gateway", type: "internal", status: "active" },
    ],
    channels: { web: false, platform: true, plugin: false, mcp: true, agent: true, automation: false, sdk: false, api: true },
    inputSchema: {}, permissions: ["twin:execute", "governance:approve"], requiredScopes: ["twin.action"],
    governance: { risk: "critical", approvalPolicy: "human_approval", auditRequired: true },
    spine: { entityType: "Action", reconciliationMode: "write" },
  },
  {
    id: "manage-projections", name: "Manage Projections",
    description: "Configure and manage Projection Engine output surfaces",
    subjectTypes: ["Projection", "Surface"], operation: "manage",
    providers: [{ id: "projection-engine", name: "Projection Engine", type: "internal", status: "active" }],
    channels: { web: true, platform: true, plugin: true, mcp: false, agent: false, automation: false, sdk: true, api: true },
    inputSchema: {}, permissions: ["projections:manage"], requiredScopes: ["projection.configure"],
    governance: { risk: "medium", approvalPolicy: "manager_approval", auditRequired: true },
    spine: { entityType: "Projection", reconciliationMode: "none" },
  },
  {
    id: "stream-events", name: "Stream Events",
    description: "Subscribe to real-time event streams across the platform",
    subjectTypes: ["Event", "Notification"], operation: "subscribe",
    providers: [
      { id: "event-bus", name: "Event Bus", type: "internal", status: "active" },
      { id: "webhook-relay", name: "Webhook Relay", type: "connector", status: "experimental" },
    ],
    channels: { web: true, platform: true, plugin: true, mcp: true, agent: true, automation: true, sdk: true, api: true },
    inputSchema: {}, permissions: ["events:subscribe"], requiredScopes: ["events.stream"],
    governance: { risk: "low", auditRequired: false },
    spine: { entityType: "Event", reconciliationMode: "read" },
  },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ChannelCell({ enabled }: { enabled: boolean }) {
  return (
    <td className="px-3 py-2.5 text-center border-l border-iw-paper-deep/50">
      {enabled ? (
        <span className="inline-flex items-center justify-center size-6 rounded-full bg-iw-forest-bright/10">
          <Check className="size-3.5 text-iw-forest-bright" />
        </span>
      ) : (
        <span className="inline-flex items-center justify-center size-6 rounded-full bg-iw-paper-deep/30">
          <X className="size-3 text-muted-foreground/40" />
        </span>
      )}
    </td>
  );
}

function ProviderBadge({ provider }: { provider: CapabilityProvider }) {
  const statusCfg = PROVIDER_STATUS_CONFIG[provider.status] ?? PROVIDER_STATUS_CONFIG.active;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-iw-paper-deep/60 bg-iw-paper-warm/80 px-2 py-0.5 text-[11px] font-medium text-foreground"
      title={`${provider.name} (${provider.type})`}
    >
      <span className={`size-1.5 rounded-full ${statusCfg.dot}`} />
      {provider.name}
      <span className="text-muted-foreground text-[10px] capitalize">· {provider.type}</span>
    </span>
  );
}

function GovernancePill({ governance }: { governance: PlatformCapability["governance"] }) {
  const risk = RISK_CONFIG[governance.risk] ?? RISK_CONFIG.low;
  return (
    <div className="flex items-center gap-1.5">
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${risk.bg} ${risk.color}`}>
        {governance.risk === "critical" || governance.risk === "high" ? (
          <AlertTriangle className="size-2.5" />
        ) : (
          <Shield className="size-2.5" />
        )}
        {risk.label}
      </span>
      {governance.approvalPolicy && (
        <span className="text-[10px] text-muted-foreground">
          {governance.approvalPolicy.replace(/_/g, " ")}
        </span>
      )}
      {governance.auditRequired && (
        <Eye className="size-3 text-muted-foreground" aria-label="Audit required" />
      )}
    </div>
  );
}

function SpineBadge({ spine }: { spine: PlatformCapability["spine"] }) {
  if (!spine.entityType) return <span className="text-[10px] text-muted-foreground">—</span>;
  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-md bg-iw-forest/10 px-1.5 py-0.5 text-[10px] font-medium text-iw-forest-bright">
        <Database className="size-2.5" />
        {spine.entityType}
      </span>
      {spine.reconciliationMode && spine.reconciliationMode !== "none" && (
        <span className="text-[10px] text-muted-foreground">
          {RECONCILIATION_LABELS[spine.reconciliationMode] ?? spine.reconciliationMode}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export interface CapabilityMatrixProps {
  /** Platform capabilities to render. Falls back to sample data. */
  capabilities?: PlatformCapability[];
  /** Optional filter by channel key */
  channelFilter?: ChannelKey[];
  /** Callback when a capability row is clicked */
  onCapabilitySelect?: (capability: PlatformCapability) => void;
}

export function CapabilityMatrix({
  capabilities: propCapabilities,
  channelFilter,
  onCapabilitySelect,
}: CapabilityMatrixProps) {
  const [search, setSearch] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [visibleChannels, setVisibleChannels] = useState<ChannelKey[]>(
    channelFilter ?? CHANNELS.map((c) => c.key)
  );

  const allCapabilities = useMemo(
    () => propCapabilities ?? SAMPLE_CAPABILITIES,
    [propCapabilities]
  );

  // ---------------------------------------------------------------------------
  // Filtering
  // ---------------------------------------------------------------------------

  const filtered = useMemo(() => {
    let result = allCapabilities;

    // text search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.operation.toLowerCase().includes(q) ||
          c.subjectTypes.some((s) => s.toLowerCase().includes(q)) ||
          c.providers.some((p) => p.name.toLowerCase().includes(q))
      );
    }

    // risk filter
    if (riskFilter !== "all") {
      result = result.filter((c) => c.governance.risk === riskFilter);
    }

    return result;
  }, [allCapabilities, search, riskFilter]);

  // ---------------------------------------------------------------------------
  // Stats
  // ---------------------------------------------------------------------------

  const stats = useMemo(() => {
    const channelCounts: Record<ChannelKey, number> = {
      web: 0, platform: 0, plugin: 0, mcp: 0,
      agent: 0, automation: 0, sdk: 0, api: 0,
    };
    for (const cap of allCapabilities) {
      for (const ch of Object.keys(cap.channels) as ChannelKey[]) {
        if (cap.channels[ch]) channelCounts[ch]++;
      }
    }
    const riskCounts = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const cap of allCapabilities) {
      riskCounts[cap.governance.risk as keyof typeof riskCounts]++;
    }
    return { channelCounts, riskCounts, total: allCapabilities.length };
  }, [allCapabilities]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const toggleChannel = (key: ChannelKey) => {
    setVisibleChannels((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]
    );
  };

  const toggleRow = (id: string) => {
    setExpandedRow((prev) => (prev === id ? null : id));
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-10 rounded-xl bg-iw-forest/10">
            <Layers className="size-5 text-iw-forest-bright" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground tracking-tight">
              Capability Matrix
            </h2>
            <p className="text-xs text-muted-foreground">
              Who can do what, using which provider, through which channel, under which policy
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-iw-forest-bright/10 px-2.5 py-1 text-[11px] font-bold text-iw-forest-bright">
            {stats.total} capabilities
          </span>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-4 gap-3">
        {(["low", "medium", "high", "critical"] as const).map((risk) => {
          const cfg = RISK_CONFIG[risk];
          return (
            <button
              key={risk}
              onClick={() => setRiskFilter((prev) => (prev === risk ? "all" : risk))}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-all ${
                riskFilter === risk
                  ? "border-iw-forest-bright/40 bg-iw-forest-bright/5"
                  : "border-iw-paper-deep/60 bg-iw-paper-warm/50 hover:bg-iw-paper-warm"
              }`}
            >
              <span className={`size-2 rounded-full ${cfg.bg} ${cfg.color}`} />
              <div className="flex flex-col">
                <span className={`text-xs font-semibold ${riskFilter === risk ? cfg.color : "text-foreground"}`}>
                  {cfg.label} Risk
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {stats.riskCounts[risk]} capabilities
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Controls ── */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Search capabilities, providers, operations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-iw-paper-warm/50 border-iw-paper-deep/60"
          />
        </div>
        <div className="flex items-center gap-1">
          <Filter className="size-3 text-muted-foreground mr-1" />
          {CHANNELS.map((ch) => (
            <button
              key={ch.key}
              onClick={() => toggleChannel(ch.key)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                visibleChannels.includes(ch.key)
                  ? "bg-iw-forest-bright/10 text-iw-forest-bright border border-iw-forest-bright/20"
                  : "bg-iw-paper-deep/30 text-muted-foreground border border-transparent"
              }`}
            >
              {ch.icon}
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Matrix Table ── */}
      <Card className="overflow-hidden border-iw-paper-deep/60 bg-iw-paper/80">
        <ScrollArea className="max-h-[520px]">
          <table className="w-full text-xs">
            {/* Header */}
            <thead className="sticky top-0 z-10 bg-iw-paper-warm/95 backdrop-blur-sm">
              <tr className="border-b border-iw-paper-deep/60">
                <th className="px-4 py-2.5 text-left font-semibold text-foreground min-w-[200px]">Capability</th>
                {visibleChannels.map((key) => {
                  const ch = CHANNELS.find((c) => c.key === key)!;
                  return (
                    <th key={key} className="px-3 py-2.5 text-center font-semibold text-foreground border-l border-iw-paper-deep/40 min-w-[60px]">
                      <div className="flex flex-col items-center gap-0.5">
                        {ch.icon}<span>{ch.label}</span>
                        <span className="text-[9px] font-normal text-muted-foreground">{stats.channelCounts[key]}</span>
                      </div>
                    </th>
                  );
                })}
                <th className="px-3 py-2.5 text-left font-semibold text-foreground border-l border-iw-paper-deep/40 min-w-[120px]">Providers</th>
                <th className="px-3 py-2.5 text-left font-semibold text-foreground border-l border-iw-paper-deep/40 min-w-[140px]">Governance</th>
                <th className="px-3 py-2.5 text-left font-semibold text-foreground border-l border-iw-paper-deep/40 min-w-[130px]">Spine</th>
              </tr>
            </thead>

            {/* Body */}
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={visibleChannels.length + 4} className="px-4 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="size-6 text-muted-foreground/40" />
                      <span className="text-sm">No capabilities match your search</span>
                      {search && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-7"
                          onClick={() => setSearch("")}
                        >
                          Clear search
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((cap) => {
                  const isExpanded = expandedRow === cap.id;
                  return (
                    <>
                      {/* Main row */}
                      <tr
                        key={cap.id}
                        className="border-b border-iw-paper-deep/40 hover:bg-iw-paper-warm/30 cursor-pointer transition-colors"
                        onClick={() => {
                          toggleRow(cap.id);
                          onCapabilitySelect?.(cap);
                        }}
                      >
                        {/* Capability name + description */}
                        <td className="px-4 py-3">
                          <div className="flex items-start gap-2">
                            <ChevronDown className={`size-3.5 mt-0.5 text-muted-foreground transition-transform shrink-0 ${isExpanded ? "rotate-0" : "-rotate-90"}`} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground truncate">
                                  {cap.name}
                                </span>
                                <span className="text-[10px] font-mono text-muted-foreground bg-iw-paper-deep/40 rounded px-1 py-0.5">
                                  {cap.operation}
                                </span>
                              </div>
                              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                                {cap.description}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                {cap.subjectTypes.map((st) => (
                                  <span
                                    key={st}
                                    className="rounded bg-iw-forest/10 px-1.5 py-0.5 text-[10px] font-medium text-iw-forest-bright"
                                  >
                                    {st}
                                  </span>
                                ))}
                                <span className="text-[10px] text-muted-foreground ml-1">
                                  {cap.permissions.length} permission{cap.permissions.length !== 1 ? "s" : ""}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Channel columns */}
                        {visibleChannels.map((key) => (
                          <ChannelCell key={key} enabled={cap.channels[key]} />
                        ))}

                        {/* Providers */}
                        <td className="px-3 py-3 border-l border-iw-paper-deep/50">
                          <div className="flex flex-wrap gap-1">
                            {cap.providers.map((p) => (
                              <ProviderBadge key={p.id} provider={p} />
                            ))}
                          </div>
                        </td>

                        {/* Governance */}
                        <td className="px-3 py-3 border-l border-iw-paper-deep/50">
                          <GovernancePill governance={cap.governance} />
                        </td>

                        {/* Spine */}
                        <td className="px-3 py-3 border-l border-iw-paper-deep/50">
                          <SpineBadge spine={cap.spine} />
                        </td>
                      </tr>

                      {/* Expanded detail row */}
                      {isExpanded && (
                        <tr key={`${cap.id}-detail`} className="bg-iw-paper-warm/20">
                          <td colSpan={visibleChannels.length + 4} className="px-6 py-4 border-b border-iw-paper-deep/40">
                            <div className="grid grid-cols-4 gap-6">
                              <div className="space-y-2">
                                <h4 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Permissions & Scopes</h4>
                                <div className="flex flex-wrap gap-1">
                                  {cap.permissions.map((perm) => (<span key={perm} className="rounded bg-iw-forest/10 px-1.5 py-0.5 text-[10px] font-mono text-iw-forest-bright">{perm}</span>))}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {cap.requiredScopes.map((scope) => (<span key={scope} className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-mono text-amber-600">{scope}</span>))}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Channel Coverage</h4>
                                <div className="grid grid-cols-4 gap-1.5">
                                  {CHANNELS.map((ch) => (
                                    <div key={ch.key} className={`flex flex-col items-center gap-0.5 rounded-md px-1.5 py-1.5 text-[10px] font-medium ${cap.channels[ch.key] ? "bg-iw-forest-bright/10 text-iw-forest-bright" : "bg-iw-paper-deep/20 text-muted-foreground"}`}>
                                      {ch.icon}{ch.label}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Provider Details</h4>
                                <div className="space-y-1.5">
                                  {cap.providers.map((p) => {
                                    const statusCfg = PROVIDER_STATUS_CONFIG[p.status] ?? PROVIDER_STATUS_CONFIG.active;
                                    return (
                                      <div key={p.id} className="flex items-center justify-between rounded-md border border-iw-paper-deep/50 bg-iw-paper/60 px-2 py-1.5">
                                        <span className="font-medium text-foreground text-[11px]">{p.name}</span>
                                        <span className="flex items-center gap-1">
                                          <span className={`size-1.5 rounded-full ${statusCfg.dot}`} />
                                          <span className={`text-[10px] capitalize ${statusCfg.text}`}>{p.type} · {p.status}</span>
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-[11px] font-semibold text-foreground uppercase tracking-wider">Governance & Spine</h4>
                                <div className="space-y-1.5 text-[11px]">
                                  <div className="flex items-center gap-2"><Lock className="size-3 text-muted-foreground" /><span className="text-muted-foreground">Risk:</span><GovernancePill governance={cap.governance} /></div>
                                  <div className="flex items-center gap-2"><Database className="size-3 text-muted-foreground" /><span className="text-muted-foreground">Entity:</span><span className="text-foreground font-medium">{cap.spine.entityType ?? "—"}</span></div>
                                  <div className="flex items-center gap-2"><RefreshCw className="size-3 text-muted-foreground" /><span className="text-muted-foreground">Reconciliation:</span><span className="text-foreground font-medium">{RECONCILIATION_LABELS[cap.spine.reconciliationMode ?? "none"]}</span></div>
                                  <div className="flex items-center gap-2"><Eye className="size-3 text-muted-foreground" /><span className="text-muted-foreground">Audit:</span><span className="text-foreground font-medium">{cap.governance.auditRequired ? "Required" : "Not required"}</span></div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })
              )}
            </tbody>
          </table>
        </ScrollArea>
      </Card>

      {/* ── Footer legend ── */}
      <div className="flex items-center justify-between text-[10px] text-muted-foreground px-1">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Check className="size-2.5 text-iw-forest-bright" /> Supported
          </span>
          <span className="flex items-center gap-1">
            <X className="size-2.5 text-muted-foreground/40" /> Not supported
          </span>
          <span className="flex items-center gap-1">
            <Eye className="size-2.5" /> Audit required
          </span>
        </div>
        <span>
          {filtered.length} of {stats.total} capabilities shown
        </span>
      </div>
    </div>
  );
}
