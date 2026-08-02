"use client";

/**
 * ConfigurationManager — Tenant-scoped MCP Pool Configuration
 * ==============================================================
 * Admin component for managing MCP pool configuration per tenant.
 * Two profiles: Development Tenant (dev tenant_id) and Customer Zero (CZ tenant_id).
 * Sections: tenant selector, MCP pool config, connector bindings, tool registry, config editor.
 * Design system: Forest · Paper · Combo tokens.
 */

import React, { useState, useCallback, useMemo } from "react";
import {
  Database,
  Plug,
  Settings2,
  Code,
  Check,
  ExternalLink,
  Layers,
  ArrowRight,
  Boxes,
  Zap,
  RefreshCw,
  Save,
  Copy,
  Eye,
  EyeOff,
  Workflow,
  Shield,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ─── Types ────────────────────────────────────────────────────────────────

interface McpEndpoint {
  id: string;
  name: string;
  url: string;
  status: "active" | "degraded" | "error";
  latencyMs?: number;
  lastCheck?: string;
}

interface ConnectorBinding {
  id: string;
  name: string;
  tenantId: string;
  status: "bound" | "pending" | "error";
  authType: "oauth" | "api_key" | "service_account";
  boundAt?: string;
  capabilities: string[];
}

interface ToolDef {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  scope: "dev" | "customer_zero" | "global";
}

interface TenantProfile {
  id: string;
  label: string;
  description: string;
  tenantId: string;
  poolId: string;
  poolName: string;
  endpoints: McpEndpoint[];
  connectors: ConnectorBinding[];
  tools: ToolDef[];
  settings: Record<string, string | number | boolean>;
}

// ─── Mock Data ────────────────────────────────────────────────────────────

const TENANTS: TenantProfile[] = [
  {
    id: "dev",
    label: "Development Tenant",
    description: "Internal dev environment — us region, dev tenant_id",
    tenantId: "iw_dev_us_001",
    poolId: "mcp_dev_pool",
    poolName: "Dev MCP Pool",
    endpoints: [
      { id: "ep1", name: "Primary Gateway", url: "https://mcp-dev.integratewise.io/v1", status: "active", latencyMs: 42, lastCheck: "2m ago" },
      { id: "ep2", name: "Sandbox Endpoint", url: "https://mcp-dev-sandbox.integratewise.io/v1", status: "active", latencyMs: 89, lastCheck: "5m ago" },
      { id: "ep3", name: "Staging (Shared)", url: "https://mcp-staging.integratewise.io/v1", status: "degraded", latencyMs: 320, lastCheck: "1m ago" },
    ],
    connectors: [
      { id: "c1", name: "GitHub", tenantId: "iw_dev_us_001", status: "bound", authType: "oauth", boundAt: "2026-07-15", capabilities: ["repo_access", "issue_mgmt", "pr_automation"] },
      { id: "c2", name: "Slack", tenantId: "iw_dev_us_001", status: "bound", authType: "oauth", boundAt: "2026-07-20", capabilities: ["messaging", "channel_sync"] },
      { id: "c3", name: "Notion", tenantId: "iw_dev_us_001", status: "pending", authType: "api_key", capabilities: ["doc_read", "doc_write"] },
    ],
    tools: [
      { id: "t1", name: "repo_analyzer", description: "Analyze repository structure and dependencies", category: "Development", enabled: true, scope: "dev" },
      { id: "t2", name: "pr_summarizer", description: "Generate PR summaries and change analysis", category: "Development", enabled: true, scope: "dev" },
      { id: "t3", name: "code_review", description: "Automated code review with suggestions", category: "Development", enabled: false, scope: "dev" },
    ],
    settings: { maxConcurrent: 10, timeoutMs: 30000, retryAttempts: 3, debugMode: true, logLevel: "verbose" },
  },
  {
    id: "cz",
    label: "Customer Zero Tenant",
    description: "Production first customer — CZ tenant_id, production pool",
    tenantId: "iw_cz_prod_001",
    poolId: "mcp_cz_pool",
    poolName: "CZ Production Pool",
    endpoints: [
      { id: "ep4", name: "Production Gateway", url: "https://mcp.integratewise.io/v1", status: "active", latencyMs: 28, lastCheck: "30s ago" },
      { id: "ep5", name: "EU Failover", url: "https://mcp-eu.integratewise.io/v1", status: "active", latencyMs: 156, lastCheck: "1m ago" },
    ],
    connectors: [
      { id: "c4", name: "HubSpot", tenantId: "iw_cz_prod_001", status: "bound", authType: "oauth", boundAt: "2026-06-01", capabilities: ["crm_sync", "deal_pipeline", "contact_mgmt"] },
      { id: "c5", name: "Salesforce", tenantId: "iw_cz_prod_001", status: "bound", authType: "service_account", boundAt: "2026-06-15", capabilities: ["crm_sync", "lead_mgmt"] },
      { id: "c6", name: "Google Workspace", tenantId: "iw_cz_prod_001", status: "error", authType: "oauth", capabilities: ["drive_access", "calendar"] },
    ],
    tools: [
      { id: "t4", name: "crm_sync", description: "Bidirectional CRM data synchronization", category: "CRM", enabled: true, scope: "customer_zero" },
      { id: "t5", name: "deal_forecast", description: "AI-powered deal forecasting and pipeline analysis", category: "Analytics", enabled: true, scope: "customer_zero" },
      { id: "t6", name: "report_generator", description: "Generate custom business reports", category: "Analytics", enabled: true, scope: "customer_zero" },
      { id: "t7", name: "workflow_engine", description: "Automated workflow execution across tools", category: "Automation", enabled: false, scope: "customer_zero" },
    ],
    settings: { maxConcurrent: 50, timeoutMs: 15000, retryAttempts: 5, debugMode: false, logLevel: "warn" },
  },
];

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500",
  bound: "bg-green-500",
  healthy: "bg-green-500",
  degraded: "bg-amber-500",
  pending: "bg-amber-500",
  error: "bg-red-500",
  inactive: "bg-gray-400",
};

const STATUS_BADGES: Record<string, string> = {
  active: "bg-green-500/10 text-green-700 border-green-200",
  bound: "bg-green-500/10 text-green-700 border-green-200",
  healthy: "bg-green-500/10 text-green-700 border-green-200",
  degraded: "bg-amber-50 text-amber-700 border-amber-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  error: "bg-red-50 text-red-700 border-red-200",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Active", bound: "Bound", healthy: "Healthy",
  degraded: "Degraded", pending: "Pending", error: "Error",
};

const AUTH_LABELS: Record<string, string> = {
  oauth: "OAuth 2.0", api_key: "API Key", service_account: "Service Account",
};

// ─── Sub-components ────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full border",
      STATUS_BADGES[status] || STATUS_BADGES.inactive
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full", STATUS_COLORS[status] || "bg-gray-400")} />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function SectionHeader({ icon, title, subtitle, action }: {
  icon: React.ReactNode; title: string; subtitle?: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--iw-forest)]/10">{icon}</div>
        <div>
          <h3 className="text-sm font-bold text-[var(--iw-ink)]">{title}</h3>
          {subtitle && <p className="text-[11px] text-[var(--iw-ink-muted)]">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function TenantSelector({ tenants, selected, onSelect }: {
  tenants: TenantProfile[]; selected: string; onSelect: (id: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {tenants.map((t) => {
        const active = t.id === selected;
        return (
          <button key={t.id} onClick={() => onSelect(t.id)} className={cn(
            "flex-1 rounded-xl border p-4 text-left transition-all",
            active
              ? "border-[var(--iw-forest)] bg-[var(--iw-forest)]/5 shadow-sm"
              : "border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/60 hover:bg-[var(--iw-paper-warm)]"
          )}>
            <div className="flex items-center justify-between mb-1.5">
              <span className={cn("text-[11px] font-bold uppercase tracking-wider",
                active ? "text-[var(--iw-forest)]" : "text-[var(--iw-ink-muted)]"
              )}>{t.label}</span>
              {active && (
                <span className="w-5 h-5 rounded-full bg-[var(--iw-forest)] flex items-center justify-center">
                  <Check className="w-3 h-3 text-[var(--iw-paper)]" />
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--iw-ink-muted)] leading-relaxed">{t.description}</p>
            <div className="flex items-center gap-3 mt-2.5">
              <span className="text-[10px] font-mono text-[var(--iw-ink-ghost)]">tenant: {t.tenantId}</span>
              <span className="text-[10px] font-mono text-[var(--iw-ink-ghost)]">pool: {t.poolId}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function DataFlowDiagram() {
  const nodes = [
    { id: "neon", label: "Neon (Spine)", icon: <Database className="w-4 h-4" />, detail: "Canonical Postgres — tenant registry" },
    { id: "d1", label: "D1 (Cache)", icon: <Layers className="w-4 h-4" />, detail: "Neon tunnels → D1 binding" },
    { id: "binding", label: "Worker Binding", icon: <Plug className="w-4 h-4" />, detail: "D1 binding for Workers runtime" },
    { id: "mcp", label: "MCP Pool", icon: <Boxes className="w-4 h-4" />, detail: "Tenant-scoped gateway" },
  ];
  return (
    <Card className="border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/40">
      <CardContent className="p-4">
        <SectionHeader icon={<Workflow className="w-4 h-4 text-[var(--iw-forest)]" />} title="Data Flow" subtitle="Neon → D1 → Binding → MCP Pool" />
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {nodes.map((n, i) => (
            <React.Fragment key={n.id}>
              <div className="flex flex-col items-center min-w-[120px]">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-green-200 bg-green-50/50 text-green-800 text-[11px] font-medium">
                  {n.icon}{n.label}
                </div>
                <span className="text-[9px] text-[var(--iw-ink-ghost)] mt-1 text-center max-w-[130px] leading-tight">{n.detail}</span>
              </div>
              {i < nodes.length - 1 && <ArrowRight className="w-4 h-4 text-[var(--iw-rule)] shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function EndpointList({ endpoints }: { endpoints: McpEndpoint[] }) {
  return (
    <div className="space-y-2">
      {endpoints.map((ep) => (
        <div key={ep.id} className="flex items-center justify-between p-3 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/40 hover:bg-[var(--iw-paper-warm)]/70 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <span className={cn("w-2 h-2 rounded-full shrink-0", STATUS_COLORS[ep.status] || "bg-gray-400")} />
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-[var(--iw-ink)] truncate">{ep.name}</div>
              <div className="text-[10px] font-mono text-[var(--iw-ink-ghost)] truncate">{ep.url}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {ep.latencyMs != null && (
              <span className={cn("text-[10px] font-mono", ep.latencyMs < 100 ? "text-green-600" : ep.latencyMs < 200 ? "text-amber-600" : "text-red-600")}>
                {ep.latencyMs}ms
              </span>
            )}
            <StatusBadge status={ep.status} />
            {ep.lastCheck && <span className="text-[10px] text-[var(--iw-ink-ghost)]">{ep.lastCheck}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ConnectorBindings({ connectors }: { connectors: ConnectorBinding[] }) {
  return (
    <div className="space-y-2">
      {connectors.map((cb) => (
        <div key={cb.id} className="flex items-center justify-between p-3 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/40 hover:bg-[var(--iw-paper-warm)]/70 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--iw-forest)]/10 shrink-0">
              <Plug className="w-4 h-4 text-[var(--iw-forest)]" />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-[var(--iw-ink)]">{cb.name}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-[var(--iw-ink-ghost)]">{AUTH_LABELS[cb.authType] || cb.authType}</span>
                {cb.boundAt && <span className="text-[10px] text-[var(--iw-ink-ghost)]">· bound {cb.boundAt}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {cb.capabilities.length > 0 && (
              <div className="flex gap-1 max-w-[180px] overflow-hidden">
                {cb.capabilities.slice(0, 2).map((cap) => (
                  <span key={cap} className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[var(--iw-forest)]/8 text-[var(--iw-forest)] border border-[var(--iw-forest)]/15 whitespace-nowrap">{cap}</span>
                ))}
                {cb.capabilities.length > 2 && <span className="text-[9px] text-[var(--iw-ink-ghost)]">+{cb.capabilities.length - 2}</span>}
              </div>
            )}
            <StatusBadge status={cb.status} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ToolRegistry({ tools, onToggle }: { tools: ToolDef[]; onToggle: (id: string) => void }) {
  const grouped = useMemo(() => {
    const map = new Map<string, ToolDef[]>();
    tools.forEach((t) => { if (!map.has(t.category)) map.set(t.category, []); map.get(t.category)!.push(t); });
    return Array.from(map.entries());
  }, [tools]);
  return (
    <div className="space-y-3">
      {grouped.map(([cat, items]) => (
        <div key={cat}>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-ink-ghost)] mb-1.5 px-1">{cat}</div>
          <div className="space-y-1">
            {items.map((tool) => (
              <div key={tool.id} className="flex items-center justify-between p-2.5 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/30 hover:bg-[var(--iw-paper-warm)]/60 transition-colors">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center justify-center w-6 h-6 rounded bg-[var(--iw-gold)]/10 shrink-0">
                    <Zap className="w-3 h-3 text-[var(--iw-gold)]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-[var(--iw-ink)] font-mono">{tool.name}</div>
                    <div className="text-[10px] text-[var(--iw-ink-ghost)] truncate">{tool.description}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[var(--iw-gold)]/10 text-[var(--iw-gold)] border border-[var(--iw-gold)]/20">{tool.scope}</span>
                  <Switch checked={tool.enabled} onCheckedChange={() => onToggle(tool.id)} className="scale-75" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ConfigEditor({ settings, tenantId, onSave }: {
  settings: Record<string, string | number | boolean>; tenantId: string;
  onSave: (s: Record<string, string | number | boolean>) => void;
}) {
  const [local, setLocal] = useState(settings);
  const [raw, setRaw] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = useCallback(() => {
    setSaving(true);
    setTimeout(() => { onSave(local); setSaving(false); }, 600);
  }, [local, onSave]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-ink-ghost)]">tenant: {tenantId}</span>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setRaw(!raw)} className="flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded border border-[var(--iw-rule)] text-[var(--iw-ink-muted)] hover:bg-[var(--iw-paper-warm)] transition-colors">
            {raw ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}{raw ? "Form" : "Raw"}
          </button>
          <button onClick={() => navigator.clipboard.writeText(JSON.stringify(local, null, 2))} className="flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded border border-[var(--iw-rule)] text-[var(--iw-ink-muted)] hover:bg-[var(--iw-paper-warm)] transition-colors">
            <Copy className="w-3 h-3" />Copy
          </button>
        </div>
      </div>
      {raw ? (
        <pre className="p-3 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-forest)] text-[var(--iw-forest-bright)] font-mono text-[11px] leading-relaxed overflow-x-auto max-h-[250px]">
          {JSON.stringify(local, null, 2)}
        </pre>
      ) : (
        <div className="space-y-2">
          {Object.entries(local).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-2.5 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/30">
              <label className="text-[12px] font-mono font-medium text-[var(--iw-ink)] min-w-0 mr-3">{key}</label>
              {typeof value === "boolean" ? (
                <Switch checked={value} onCheckedChange={() => setLocal((p) => ({ ...p, [key]: !p[key] }))} className="scale-75" />
              ) : typeof value === "number" ? (
                <input type="number" value={value} onChange={(e) => { const n = parseInt(e.target.value, 10); if (!isNaN(n)) setLocal((p) => ({ ...p, [key]: n })); }}
                  className="w-24 px-2 py-1 text-[11px] font-mono text-right rounded border border-[var(--iw-rule)] bg-[var(--iw-paper)] text-[var(--iw-ink)] focus:outline-none focus:border-[var(--iw-forest)]" />
              ) : (
                <input type="text" value={String(value)} onChange={(e) => setLocal((p) => ({ ...p, [key]: e.target.value }))}
                  className="w-32 px-2 py-1 text-[11px] font-mono rounded border border-[var(--iw-rule)] bg-[var(--iw-paper)] text-[var(--iw-ink)] focus:outline-none focus:border-[var(--iw-forest)]" />
              )}
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-end pt-1">
        <Button size="sm" onClick={save} disabled={saving}
          className="bg-[var(--iw-forest)] text-[var(--iw-paper)] hover:bg-[var(--iw-forest-mid)] text-[11px] font-semibold px-4">
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Save className="w-3.5 h-3.5 mr-1.5" />}
          Save Configuration
        </Button>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export default function ConfigurationManager() {
  const [selected, setSelected] = useState("dev");
  const [tab, setTab] = useState("pool");
  const [tenants, setTenants] = useState(TENANTS);

  const active = useMemo(() => tenants.find((t) => t.id === selected) || tenants[0], [tenants, selected]);

  const toggleTool = useCallback((toolId: string) => {
    setTenants((prev) => prev.map((t) => t.id !== selected ? t : {
      ...t, tools: t.tools.map((tool) => tool.id === toolId ? { ...tool, enabled: !tool.enabled } : tool),
    }));
  }, [selected]);

  const saveSettings = useCallback((settings: Record<string, string | number | boolean>) => {
    setTenants((prev) => prev.map((t) => t.id === selected ? { ...t, settings } : t));
  }, [selected]);

  const bound = active.connectors.filter((c) => c.status === "bound").length;
  const activeTools = active.tools.filter((t) => t.enabled).length;
  const healthy = active.endpoints.filter((e) => e.status === "active").length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--iw-forest)]">
              <Settings2 className="w-5 h-5 text-[var(--iw-paper)]" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[var(--iw-ink)]">Configuration Manager</h1>
              <p className="text-[11px] text-[var(--iw-ink-muted)]">Tenant-scoped MCP pool configuration and connector management</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-[var(--iw-ink-ghost)] bg-[var(--iw-paper-warm)] px-2 py-1 rounded border border-[var(--iw-rule-light)]">
              pool: {active.poolId}
            </span>
            <button className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-[var(--iw-rule)] text-[var(--iw-ink-muted)] hover:bg-[var(--iw-paper-warm)] transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-5">
          <TenantSelector tenants={tenants} selected={selected} onSelect={setSelected} />

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Endpoints", value: `${healthy}/${active.endpoints.length}`, color: "var(--iw-forest)" },
              { label: "Bound Connectors", value: `${bound}/${active.connectors.length}`, color: "var(--iw-accent)" },
              { label: "Active Tools", value: `${activeTools}/${active.tools.length}`, color: "var(--iw-gold)" },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between p-3 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/40">
                <span className="text-[11px] font-medium text-[var(--iw-ink-muted)]">{s.label}</span>
                <span className="text-[14px] font-bold" style={{ color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>

          <DataFlowDiagram />

          {/* Tabs */}
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 max-w-lg">
              <TabsTrigger value="pool" className="text-[11px]"><Boxes className="w-3.5 h-3.5 mr-1" />MCP Pool</TabsTrigger>
              <TabsTrigger value="connectors" className="text-[11px]"><Plug className="w-3.5 h-3.5 mr-1" />Connectors</TabsTrigger>
              <TabsTrigger value="tools" className="text-[11px]"><Zap className="w-3.5 h-3.5 mr-1" />Tools</TabsTrigger>
              <TabsTrigger value="config" className="text-[11px]"><Code className="w-3.5 h-3.5 mr-1" />Config</TabsTrigger>
            </TabsList>

            <TabsContent value="pool" className="mt-4 space-y-4">
              <Card className="border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/40">
                <CardContent className="p-4">
                  <SectionHeader icon={<Boxes className="w-4 h-4 text-[var(--iw-forest)]" />}
                    title={`${active.poolName} — Endpoints`} subtitle={`${active.endpoints.length} endpoints configured`}
                    action={<button className="flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded border border-[var(--iw-forest)]/20 text-[var(--iw-forest)] hover:bg-[var(--iw-forest)]/5 transition-colors">
                      <ExternalLink className="w-3 h-3" />Pool Dashboard</button>} />
                  <EndpointList endpoints={active.endpoints} />
                </CardContent>
              </Card>
              <Card className="border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/40">
                <CardContent className="p-4">
                  <SectionHeader icon={<Shield className="w-4 h-4 text-[var(--iw-gold)]" />} title="Pool Security" subtitle="Auth and access control" />
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Auth Method", value: "JWT + Tenant Claim", desc: "Tokens validated against tenant_id claim" },
                      { label: "Rate Limiting", value: "Per-tenant quota", desc: `${active.settings.maxConcurrent} concurrent / ${active.settings.retryAttempts} retries` },
                      { label: "TLS", value: "Enforced", desc: "All pool endpoints require HTTPS" },
                      { label: "Audit Logging", value: active.settings.debugMode ? "Verbose" : "Standard", desc: "Tool invocations logged to D1" },
                    ].map((item) => (
                      <div key={item.label} className="p-3 rounded-lg border border-[var(--iw-rule-light)] bg-[var(--iw-paper-warm)]/30">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--iw-ink-ghost)] mb-1">{item.label}</div>
                        <div className="text-[12px] font-semibold text-[var(--iw-ink)]">{item.value}</div>
                        <div className="text-[10px] text-[var(--iw-ink-ghost)] mt-0.5">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="connectors" className="mt-4">
              <Card className="border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/40">
                <CardContent className="p-4">
                  <SectionHeader icon={<Plug className="w-4 h-4 text-[var(--iw-forest)]" />}
                    title="Connector Bindings" subtitle={`${bound} bound, ${active.connectors.length - bound} other`}
                    action={<button className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded bg-[var(--iw-forest)] text-[var(--iw-paper)] hover:bg-[var(--iw-forest-mid)] transition-colors">
                      <Plug className="w-3 h-3 mr-1" />Add Connector</button>} />
                  <ConnectorBindings connectors={active.connectors} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tools" className="mt-4">
              <Card className="border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/40">
                <CardContent className="p-4">
                  <SectionHeader icon={<Zap className="w-4 h-4 text-[var(--iw-gold)]" />}
                    title="Tool Registry" subtitle={`${activeTools} active out of ${active.tools.length}`} />
                  <ToolRegistry tools={active.tools} onToggle={toggleTool} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="config" className="mt-4">
              <Card className="border-[var(--iw-rule)] bg-[var(--iw-paper-warm)]/40">
                <CardContent className="p-4">
                  <SectionHeader icon={<Code className="w-4 h-4 text-[var(--iw-forest)]" />}
                    title="Tenant Configuration" subtitle="Runtime settings for MCP pool and tool execution" />
                  <ConfigEditor settings={active.settings} tenantId={active.tenantId} onSave={saveSettings} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
    </div>
  );
}
