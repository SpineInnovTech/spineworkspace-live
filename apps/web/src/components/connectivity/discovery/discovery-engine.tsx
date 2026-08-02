/**
 * DiscoveryEngine — Discovers available connectors, capabilities, agents,
 * and tools per tenant. Shows discovery status, health, and manual refresh.
 *
 * Architecture:
 *   - Connectors come from the marketplace catalog
 *   - Capabilities are registered in the Capability Matrix
 *   - Agents are registered in the Agent Registry
 *   - Tools are exposed via MCP Pool
 *
 * Tenant-scoped: each tenant sees different available resources.
 * Follows design system: Forest · Paper · Combo tokens.
 */

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Radar,
  RefreshCw,
  Plug,
  Zap,
  Brain,
  Wrench,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
  ChevronDown,
  ChevronRight,
  Search,
  Filter,
  Activity,
  X,
  SearchX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";
import { DataState } from "@/components/shared/data-state";

// ─── Types ─────────────────────────────────────────────────────────────────

interface DiscoveredConnector {
  id: string;
  name: string;
  category: string;
  authType: "oauth" | "api_key";
  status: "active" | "inactive" | "error";
  health: "healthy" | "degraded" | "down";
  toolsCount: number;
  lastSeen?: string;
}

interface DiscoveredCapability {
  id: string;
  name: string;
  domain: string;
  registered: boolean;
  version: string;
  description?: string;
}

interface DiscoveredAgent {
  id: string;
  name: string;
  type: "autonomous" | "triggered" | "scheduled";
  status: "running" | "idle" | "error";
  capabilities: string[];
}

interface DiscoveredTool {
  id: string;
  name: string;
  server: string;
  category: string;
  inputSchema?: Record<string, unknown>;
  healthy: boolean;
}

type DiscoveryDomain = "connectors" | "capabilities" | "agents" | "tools";

interface DomainSummary {
  total: number;
  healthy: number;
  unhealthy: number;
  lastScanned?: string;
}

interface DiscoveryResult {
  connectors: DiscoveredConnector[];
  capabilities: DiscoveredCapability[];
  agents: DiscoveredAgent[];
  tools: DiscoveredTool[];
  summary: Record<DiscoveryDomain, DomainSummary>;
}

type DiscoveryStatus = "idle" | "scanning" | "complete" | "error";

interface DiscoveryEngineProps {
  /** Tenant ID to scope discovery to */
  tenantId?: string;
  /** Called when a connector is selected */
  onConnectorSelect?: (connector: DiscoveredConnector) => void;
  /** Called when an agent is selected */
  onAgentSelect?: (agent: DiscoveredAgent) => void;
  /** Auto-scan on mount */
  autoScan?: boolean;
  /** Refresh interval in ms (0 = disabled) */
  refreshInterval?: number;
  className?: string;
}

// ─── Constants ──────────────────────────────────────────────────────────────

const DOMAIN_META: Record<
  DiscoveryDomain,
  { label: string; icon: React.ReactNode; color: string }
> = {
  connectors: {
    label: "Connectors",
    icon: <Plug className="w-4 h-4" />,
    color: "text-blue-600",
  },
  capabilities: {
    label: "Capabilities",
    icon: <Zap className="w-4 h-4" />,
    color: "text-amber-600",
  },
  agents: {
    label: "Agents",
    icon: <Brain className="w-4 h-4" />,
    color: "text-purple-600",
  },
  tools: {
    label: "MCP Tools",
    icon: <Wrench className="w-4 h-4" />,
    color: "text-cyan-600",
  },
};

const HEALTH_STYLES: Record<
  string,
  { bg: string; text: string; label: string; icon: React.ReactNode }
> = {
  healthy: {
    bg: "bg-green-50 border-green-200",
    text: "text-green-700",
    label: "Healthy",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  degraded: {
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
    label: "Degraded",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
  down: {
    bg: "bg-red-50 border-red-200",
    text: "text-red-700",
    label: "Down",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
  active: {
    bg: "bg-green-50 border-green-200",
    text: "text-green-700",
    label: "Active",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  inactive: {
    bg: "bg-gray-50 border-gray-200",
    text: "text-gray-500",
    label: "Inactive",
    icon: <X className="w-3.5 h-3.5" />,
  },
  error: {
    bg: "bg-red-50 border-red-200",
    text: "text-red-700",
    label: "Error",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
  running: {
    bg: "bg-green-50 border-green-200",
    text: "text-green-700",
    label: "Running",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  idle: {
    bg: "bg-gray-50 border-gray-200",
    text: "text-gray-500",
    label: "Idle",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
};

// ─── Health Badge ───────────────────────────────────────────────────────────

function HealthBadge({ status }: { status: string }) {
  const style = HEALTH_STYLES[status] || HEALTH_STYLES.error;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border",
        style.bg,
        style.text
      )}
    >
      {style.icon}
      {style.label}
    </span>
  );
}

// ─── Domain Summary Card ────────────────────────────────────────────────────

function DomainCard({
  domain,
  summary,
  isExpanded,
  onToggle,
}: {
  domain: DiscoveryDomain;
  summary: DomainSummary;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const meta = DOMAIN_META[domain];
  const healthPercent =
    summary.total > 0
      ? Math.round((summary.healthy / summary.total) * 100)
      : 0;

  return (
    <button
      onClick={onToggle}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left",
        isExpanded
          ? "bg-[var(--iw-surface-raised)] border-[var(--iw-forest)]"
          : "bg-[var(--iw-surface-subtle)] border-[var(--iw-border-subtle)] hover:border-[var(--iw-forest)]"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--iw-surface-raised)]",
          meta.color
        )}
      >
        {meta.icon}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[var(--iw-text-strong)]">
            {meta.label}
          </span>
          <span className="text-xs text-[var(--iw-text-muted)]">
            {summary.total}
          </span>
        </div>
        {/* Health bar */}
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1.5 bg-[var(--iw-border-subtle)] rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                healthPercent >= 80
                  ? "bg-green-500"
                  : healthPercent >= 50
                    ? "bg-amber-500"
                    : "bg-red-500"
              )}
              style={{ width: `${healthPercent}%` }}
            />
          </div>
          <span className="text-xs text-[var(--iw-text-faint)] min-w-[2.5rem] text-right">
            {healthPercent}%
          </span>
        </div>
      </div>

      {isExpanded ? (
        <ChevronDown className="w-4 h-4 text-[var(--iw-text-muted)]" />
      ) : (
        <ChevronRight className="w-4 h-4 text-[var(--iw-text-muted)]" />
      )}
    </button>
  );
}

// ─── Connector Row ──────────────────────────────────────────────────────────

function ConnectorRow({
  connector,
  onSelect,
}: {
  connector: DiscoveredConnector;
  onSelect?: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--iw-surface-subtle)] transition-colors text-left"
    >
      <div className="flex items-center justify-center w-7 h-7 rounded-md bg-[var(--iw-surface-raised)] text-blue-600">
        <Plug className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[var(--iw-text-strong)] truncate">
          {connector.name}
        </div>
        <div className="text-xs text-[var(--iw-text-muted)]">
          {connector.category} · {connector.toolsCount} tools
        </div>
      </div>

      <HealthBadge status={connector.status} />
    </button>
  );
}

// ─── Agent Row ──────────────────────────────────────────────────────────────

function AgentRow({
  agent,
  onSelect,
}: {
  agent: DiscoveredAgent;
  onSelect?: () => void;
}) {
  const typeLabel: Record<string, string> = {
    autonomous: "Autonomous",
    triggered: "Triggered",
    scheduled: "Scheduled",
  };

  return (
    <button
      onClick={onSelect}
      className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--iw-surface-subtle)] transition-colors text-left"
    >
      <div className="flex items-center justify-center w-7 h-7 rounded-md bg-[var(--iw-surface-raised)] text-purple-600">
        <Brain className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[var(--iw-text-strong)] truncate">
          {agent.name}
        </div>
        <div className="text-xs text-[var(--iw-text-muted)]">
          {typeLabel[agent.type] || agent.type} · {agent.capabilities.length}{" "}
          caps
        </div>
      </div>

      <HealthBadge status={agent.status} />
    </button>
  );
}

// ─── Capability Row ─────────────────────────────────────────────────────────

function CapabilityRow({ capability }: { capability: DiscoveredCapability }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg text-left">
      <div className="flex items-center justify-center w-7 h-7 rounded-md bg-[var(--iw-surface-raised)] text-amber-600">
        <Zap className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[var(--iw-text-strong)] truncate">
          {capability.name}
        </div>
        <div className="text-xs text-[var(--iw-text-muted)]">
          {capability.domain} · v{capability.version}
        </div>
      </div>

      {capability.registered ? (
        <HealthBadge status="active" />
      ) : (
        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border bg-gray-50 border-gray-200 text-gray-500">
          Unregistered
        </span>
      )}
    </div>
  );
}

// ─── Tool Row ───────────────────────────────────────────────────────────────

function ToolRow({ tool }: { tool: DiscoveredTool }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg text-left">
      <div className="flex items-center justify-center w-7 h-7 rounded-md bg-[var(--iw-surface-raised)] text-cyan-600">
        <Wrench className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[var(--iw-text-strong)] truncate">
          {tool.name}
        </div>
        <div className="text-xs text-[var(--iw-text-muted)]">
          {tool.server} · {tool.category}
        </div>
      </div>

      {tool.healthy ? (
        <CheckCircle className="w-4 h-4 text-green-500" />
      ) : (
        <AlertCircle className="w-4 h-4 text-red-400" />
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export function DiscoveryEngine({
  tenantId,
  onConnectorSelect,
  onAgentSelect,
  autoScan = true,
  refreshInterval = 300_000,
  className,
}: DiscoveryEngineProps) {
  const [result, setResult] = useState<DiscoveryResult | null>(null);
  const [status, setStatus] = useState<DiscoveryStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [expandedDomains, setExpandedDomains] = useState<Set<DiscoveryDomain>>(
    new Set(["connectors"])
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [lastScanTime, setLastScanTime] = useState<Date | null>(null);
  const [filterDomain, setFilterDomain] = useState<DiscoveryDomain | null>(null);

  // ── Discovery scan ────────────────────────────────────────────────────────

  const runDiscovery = useCallback(async () => {
    try {
      setStatus("scanning");
      setError(null);

      const response = await apiFetch<DiscoveryResult>(
        `/api/discovery/scan${tenantId ? `?tenantId=${tenantId}` : ""}`
      );

      setResult(response);
      setLastScanTime(new Date());
      setStatus("complete");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Discovery scan failed";
      setError(message);
      setStatus("error");
    }
  }, [tenantId]);

  // Auto-scan on mount
  useEffect(() => {
    if (autoScan) {
      runDiscovery();
    }
  }, [autoScan, runDiscovery]);

  // Auto-refresh interval
  useEffect(() => {
    if (refreshInterval <= 0) return;
    const timer = setInterval(runDiscovery, refreshInterval);
    return () => clearInterval(timer);
  }, [refreshInterval, runDiscovery]);

  // ── Derived data ──────────────────────────────────────────────────────────

  const filteredData = useMemo(() => {
    if (!result) return null;
    const q = searchQuery.toLowerCase();

    const matchItem = (name: string) =>
      !q || name.toLowerCase().includes(q);

    const connectors = result.connectors.filter(
      (c) => matchItem(c.name) || matchItem(c.category)
    );
    const capabilities = result.capabilities.filter(
      (c) => matchItem(c.name) || matchItem(c.domain)
    );
    const agents = result.agents.filter(
      (a) => matchItem(a.name) || a.capabilities.some(matchItem)
    );
    const tools = result.tools.filter(
      (t) => matchItem(t.name) || matchItem(t.server) || matchItem(t.category)
    );

    return { connectors, capabilities, agents, tools };
  }, [result, searchQuery]);

  const overallHealth = useMemo(() => {
    if (!result) return null;
    const domains = Object.values(result.summary);
    const total = domains.reduce((s, d) => s + d.total, 0);
    const healthy = domains.reduce((s, d) => s + d.healthy, 0);
    if (total === 0) return null;
    const percent = Math.round((healthy / total) * 100);
    return { total, healthy, percent };
  }, [result]);

  const activeDomains = useMemo(() => {
    if (!filterDomain) return ["connectors", "capabilities", "agents", "tools"] as DiscoveryDomain[];
    return [filterDomain];
  }, [filterDomain]);

  // ── Toggle domain expansion ───────────────────────────────────────────────

  const toggleDomain = useCallback((domain: DiscoveryDomain) => {
    setExpandedDomains((prev) => {
      const next = new Set(prev);
      if (next.has(domain)) {
        next.delete(domain);
      } else {
        next.add(domain);
      }
      return next;
    });
  }, []);

  // ── Render: Loading state ─────────────────────────────────────────────────

  if (status === "scanning" && !result) {
    return (
      <div className={cn("flex flex-col", className)}>
        <div className="flex items-center justify-center py-16 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--iw-forest)]" />
          <div>
            <p className="text-sm font-medium text-[var(--iw-text-strong)]">
              Scanning tenant resources…
            </p>
            <p className="text-xs text-[var(--iw-text-muted)] mt-1">
              Discovering connectors, capabilities, agents, and tools
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Render: Error state ───────────────────────────────────────────────────

  if (status === "error" && !result) {
    return (
      <div className={cn("flex flex-col", className)}>
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-[var(--iw-status-danger)]" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-[var(--iw-text-strong)]">
              Discovery Failed
            </h3>
            <p className="text-sm text-[var(--iw-text-muted)] mt-1">
              {error || "Could not connect to the discovery service"}
            </p>
          </div>
          <button
            onClick={runDiscovery}
            className="px-4 py-2 text-sm font-medium text-[var(--iw-forest)] bg-[var(--iw-surface-subtle)] hover:bg-[var(--iw-surface-raised)] rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Discovery
          </button>
        </div>
      </div>
    );
  }

  // ── Render: Main UI ───────────────────────────────────────────────────────

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--iw-border-subtle)] bg-[var(--iw-paper)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--iw-forest)] text-white">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--iw-text-strong)]">
              Resource Discovery
            </h2>
            <p className="text-xs text-[var(--iw-text-muted)]">
              Tenant-scanned available resources
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {lastScanTime && (
            <span className="text-xs text-[var(--iw-text-faint)]">
              Last scan: {lastScanTime.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={runDiscovery}
            disabled={status === "scanning"}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
              status === "scanning"
                ? "bg-[var(--iw-surface-subtle)] text-[var(--iw-text-faint)] cursor-not-allowed"
                : "bg-[var(--iw-forest)] text-white hover:bg-[var(--iw-forest-bright)]"
            )}
          >
            {status === "scanning" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {status === "scanning" ? "Scanning…" : "Refresh"}
          </button>
        </div>
      </div>

      {/* ── Overall Health Bar ─────────────────────────────────────────── */}
      {overallHealth && (
        <div className="px-4 py-3 bg-[var(--iw-surface-subtle)] border-b border-[var(--iw-border-subtle)]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-[var(--iw-text-muted)]">
              Overall Health
            </span>
            <span className="text-xs text-[var(--iw-text-muted)]">
              {overallHealth.healthy}/{overallHealth.total} healthy
            </span>
          </div>
          <div className="h-2 bg-[var(--iw-border-subtle)] rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700",
                overallHealth.percent >= 80
                  ? "bg-green-500"
                  : overallHealth.percent >= 50
                    ? "bg-amber-500"
                    : "bg-red-500"
              )}
              style={{ width: `${overallHealth.percent}%` }}
            />
          </div>
          <div className="flex items-center gap-1 mt-1.5">
            {overallHealth.percent >= 80 ? (
              <CheckCircle className="w-3 h-3 text-green-500" />
            ) : (
              <AlertCircle className="w-3 h-3 text-amber-500" />
            )}
            <span className="text-xs text-[var(--iw-text-muted)]">
              {overallHealth.percent >= 80
                ? "All systems operational"
                : overallHealth.percent >= 50
                  ? "Some resources degraded"
                  : "Multiple resources down"}
            </span>
          </div>
        </div>
      )}

      {/* ── Search & Filter ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-[var(--iw-border-subtle)]">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--iw-text-faint)]" />
          <input
            type="text"
            placeholder="Search resources…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-8 py-1.5 text-sm bg-[var(--iw-surface-subtle)] border border-[var(--iw-border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--iw-forest-bright)] focus:border-transparent placeholder:text-[var(--iw-text-faint)]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--iw-text-faint)] hover:text-[var(--iw-text-muted)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-[var(--iw-text-faint)]" />
          {(["connectors", "capabilities", "agents", "tools"] as DiscoveryDomain[]).map(
            (domain) => {
              const meta = DOMAIN_META[domain];
              return (
                <button
                  key={domain}
                  onClick={() =>
                    setFilterDomain((prev) => (prev === domain ? null : domain))
                  }
                  className={cn(
                    "flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors",
                    filterDomain === domain
                      ? "bg-[var(--iw-forest)] text-white"
                      : "text-[var(--iw-text-muted)] hover:bg-[var(--iw-surface-subtle)]"
                  )}
                >
                  {meta.icon}
                  <span className="hidden sm:inline">{meta.label}</span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* ── Domain Sections ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {!result ? (
          <DataState.Empty
            title="No discovery data"
            message="Run a discovery scan to find available tenant resources."
            icon={<SearchX className="w-8 h-8 text-[var(--iw-text-faint)]" />}
            action={{ label: "Start Discovery", onClick: runDiscovery }}
          />
        ) : (
          activeDomains.map((domain) => {
            const meta = DOMAIN_META[domain];
            const summary = result.summary[domain];
            const items = filteredData?.[domain] ?? [];
            const isExpanded = expandedDomains.has(domain);

            return (
              <div key={domain}>
                <DomainCard
                  domain={domain}
                  summary={summary}
                  isExpanded={isExpanded}
                  onToggle={() => toggleDomain(domain)}
                />

                {isExpanded && (
                  <div className="ml-3 mt-1.5 space-y-0.5 border-l-2 border-[var(--iw-border-subtle)] pl-3">
                    {items.length === 0 ? (
                      <div className="flex items-center gap-2 py-3 text-xs text-[var(--iw-text-faint)]">
                        {meta.icon}
                        <span>
                          {searchQuery
                            ? "No matches for search"
                            : `No ${meta.label.toLowerCase()} discovered`}
                        </span>
                      </div>
                    ) : (
                      items.map((item) => {
                        if (domain === "connectors") {
                          const c = item as DiscoveredConnector;
                          return (
                            <ConnectorRow
                              key={c.id}
                              connector={c}
                              onSelect={() => onConnectorSelect?.(c)}
                            />
                          );
                        }
                        if (domain === "agents") {
                          const a = item as DiscoveredAgent;
                          return (
                            <AgentRow
                              key={a.id}
                              agent={a}
                              onSelect={() => onAgentSelect?.(a)}
                            />
                          );
                        }
                        if (domain === "capabilities") {
                          return (
                            <CapabilityRow
                              key={(item as DiscoveredCapability).id}
                              capability={item as DiscoveredCapability}
                            />
                          );
                        }
                        return (
                          <ToolRow
                            key={(item as DiscoveredTool).id}
                            tool={item as DiscoveredTool}
                          />
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── Footer: Refresh indicator ───────────────────────────────────── */}
      {result && (
        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--iw-border-subtle)] bg-[var(--iw-surface-subtle)]">
          <div className="flex items-center gap-2">
            <Activity
              className={cn(
                "w-3.5 h-3.5",
                status === "scanning"
                  ? "text-amber-500 animate-pulse"
                  : "text-green-500"
              )}
            />
            <span className="text-xs text-[var(--iw-text-muted)]">
              {status === "scanning" ? "Scanning in progress…" : "Discovery idle"}
            </span>
          </div>
          {refreshInterval > 0 && (
            <span className="text-xs text-[var(--iw-text-faint)]">
              Auto-refresh every {Math.round(refreshInterval / 60_000)}m
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default DiscoveryEngine;
