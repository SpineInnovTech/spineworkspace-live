/**
 * SpineNetworkView — Visualizes the IntegrateWise Spine data architecture.
 *
 * Architecture (top → bottom):
 *   Neon (Postgres)  →  Tunnel  →  D1 (Binding)  →  Gateway  →  Workers
 *       canonical            sync       binding           routing    compute
 *
 * Shows:
 *   • Entity graph: 16 root concepts + 7 operational primitives
 *   • Relationships: parent/child, reference, computed, sync
 *   • Data flow health: per-link latency, error rate, throughput
 *   • Sync status: Neon→D1 lag, D1 freshness, Worker cache
 *   • Tenant scope: Development vs Customer Zero profiles
 *
 * Design: Forest · Paper · Combo tokens.
 */

"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Database,
  Layers,
  ArrowDown,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Activity,
  Zap,
  Shield,
  GitBranch,
  Network,
  Server,
  Globe,
  Timer,
  TrendingUp,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────────────────

type SyncStatus = "synced" | "syncing" | "stale" | "error";
type HealthLevel = "healthy" | "degraded" | "down";

interface SpineNode {
  id: string;
  label: string;
  tier: "canonical" | "binding" | "gateway" | "worker";
  status: HealthLevel;
  syncStatus: SyncStatus;
  latencyMs: number;
  throughput: number;
  errorRate: number;
  lastSync?: string;
  description: string;
}

interface SpineLink {
  id: string;
  from: string;
  to: string;
  type: "tunnel" | "sync" | "query" | "stream";
  status: HealthLevel;
  latencyMs: number;
  throughput: number;
  label: string;
}

interface EntityNode {
  id: string;
  name: string;
  category: "root" | "operational";
  domain: string;
  status: "active" | "inactive" | "migrating";
  records: number;
  relationships: number;
}

type TenantScope = "development" | "customer-zero";

interface TenantProfile {
  id: string;
  name: string;
  tenantId: string;
  description: string;
}

interface SpineNetworkData {
  nodes: SpineNode[];
  links: SpineLink[];
  entities: EntityNode[];
  overallHealth: HealthLevel;
  syncLag: number;
  totalThroughput: number;
}

// ─── Constants ─────────────────────────────────────────────────────────────

const TENANT_PROFILES: TenantProfile[] = [
  {
    id: "development",
    name: "Development",
    tenantId: "dev-001",
    description: "Development tenant for testing and staging",
  },
  {
    id: "customer-zero",
    name: "Customer Zero",
    tenantId: "cz-001",
    description: "Production customer zero — first live tenant",
  },
];

const TIER_META: Record<
  SpineNode["tier"],
  { label: string; icon: React.ReactNode; color: string; bgColor: string }
> = {
  canonical: {
    label: "Neon (Canonical)",
    icon: <Database className="w-4 h-4" />,
    color: "text-[var(--iw-forest)]",
    bgColor: "bg-[var(--iw-forest)]/10",
  },
  binding: {
    label: "D1 (Binding)",
    icon: <Layers className="w-4 h-4" />,
    color: "text-[var(--iw-forest-mid)]",
    bgColor: "bg-[var(--iw-forest-mid)]/10",
  },
  gateway: {
    label: "Gateway",
    icon: <Globe className="w-4 h-4" />,
    color: "text-[var(--iw-gold)]",
    bgColor: "bg-[var(--iw-gold)]/10",
  },
  worker: {
    label: "Workers",
    icon: <Server className="w-4 h-4" />,
    color: "text-[var(--iw-slate-mid)]",
    bgColor: "bg-[var(--iw-slate-mid)]/10",
  },
};

const HEALTH_STYLES: Record<
  HealthLevel,
  { bg: string; text: string; border: string; label: string; icon: React.ReactNode }
> = {
  healthy: {
    bg: "bg-[var(--iw-status-success)]/8",
    text: "text-[var(--iw-status-success)]",
    border: "border-[var(--iw-status-success)]/20",
    label: "Healthy",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  degraded: {
    bg: "bg-[var(--iw-gold)]/8",
    text: "text-[var(--iw-gold)]",
    border: "border-[var(--iw-gold)]/20",
    label: "Degraded",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
  down: {
    bg: "bg-[var(--iw-red)]/8",
    text: "text-[var(--iw-red)]",
    border: "border-[var(--iw-red)]/20",
    label: "Down",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
};

const SYNC_STYLES: Record<
  SyncStatus,
  { bg: string; text: string; label: string }
> = {
  synced: { bg: "bg-[var(--iw-status-success)]/8", text: "text-[var(--iw-status-success)]", label: "Synced" },
  syncing: { bg: "bg-[var(--iw-forest-mid)]/8", text: "text-[var(--iw-forest-mid)]", label: "Syncing" },
  stale: { bg: "bg-[var(--iw-gold)]/8", text: "text-[var(--iw-gold)]", label: "Stale" },
  error: { bg: "bg-[var(--iw-red)]/8", text: "text-[var(--iw-red)]", label: "Error" },
};

// 16 root entity concepts
const ROOT_ENTITIES: { id: string; name: string; domain: string }[] = [
  { id: "tenant", name: "Tenant", domain: "Core" },
  { id: "user", name: "User", domain: "Core" },
  { id: "workspace", name: "Workspace", domain: "Core" },
  { id: "connector", name: "Connector", domain: "Integration" },
  { id: "capability", name: "Capability", domain: "Integration" },
  { id: "agent", name: "Agent", domain: "AI" },
  { id: "tool", name: "Tool", domain: "AI" },
  { id: "workflow", name: "Workflow", domain: "Automation" },
  { id: "trigger", name: "Trigger", domain: "Automation" },
  { id: "record", name: "Record", domain: "Data" },
  { id: "schema", name: "Schema", domain: "Data" },
  { id: "pipeline", name: "Pipeline", domain: "Data" },
  { id: "deployment", name: "Deployment", domain: "Ops" },
  { id: "metric", name: "Metric", domain: "Observability" },
  { id: "log", name: "Log", domain: "Observability" },
  { id: "event", name: "Event", domain: "Messaging" },
];

// 7 operational primitives
const OPERATIONAL_PRIMITIVES: { id: string; name: string; domain: string }[] = [
  { id: "sync-task", name: "Sync Task", domain: "Ops" },
  { id: "retry-queue", name: "Retry Queue", domain: "Resilience" },
  { id: "cache-invalidate", name: "Cache Invalidation", domain: "Performance" },
  { id: "webhook-dispatch", name: "Webhook Dispatch", domain: "Messaging" },
  { id: "rate-limiter", name: "Rate Limiter", domain: "Protection" },
  { id: "audit-trail", name: "Audit Trail", domain: "Compliance" },
  { id: "snapshot", name: "Snapshot", domain: "Recovery" },
];

// ─── Mock Data Generator ───────────────────────────────────────────────────

function generateMockData(tenant: TenantScope): SpineNetworkData {
  const jitter = () => Math.random() * 10 - 5;
  const baseLatency = tenant === "customer-zero" ? 12 : 8;

  return {
    overallHealth: "healthy",
    syncLag: tenant === "customer-zero" ? 1.2 : 0.8,
    totalThroughput: tenant === "customer-zero" ? 2480 : 620,
    nodes: [
      {
        id: "neon",
        label: "Neon Postgres",
        tier: "canonical",
        status: "healthy",
        syncStatus: "synced",
        latencyMs: baseLatency + jitter(),
        throughput: tenant === "customer-zero" ? 1200 : 300,
        errorRate: 0.01,
        lastSync: "12s ago",
        description: "Canonical source of truth — all writes land here",
      },
      {
        id: "d1",
        label: "D1 Database",
        tier: "binding",
        status: "healthy",
        syncStatus: tenant === "customer-zero" ? "syncing" : "synced",
        latencyMs: baseLatency * 0.4 + jitter(),
        throughput: tenant === "customer-zero" ? 1080 : 280,
        errorRate: 0.02,
        lastSync: "8s ago",
        description: "Cloudflare D1 binding — fast reads for Workers",
      },
      {
        id: "gateway",
        label: "Cloudflare Gateway",
        tier: "gateway",
        status: "healthy",
        syncStatus: "synced",
        latencyMs: baseLatency * 0.2 + jitter(),
        throughput: tenant === "customer-zero" ? 960 : 240,
        errorRate: 0.005,
        description: "Routes requests to correct Worker by tenant + domain",
      },
      {
        id: "worker-core",
        label: "Worker: Core API",
        tier: "worker",
        status: "healthy",
        syncStatus: "synced",
        latencyMs: baseLatency * 0.3 + jitter(),
        throughput: tenant === "customer-zero" ? 480 : 120,
        errorRate: 0.01,
        description: "Primary API Worker — CRUD, auth, tenant routing",
      },
      {
        id: "worker-sync",
        label: "Worker: Sync Engine",
        tier: "worker",
        status: tenant === "customer-zero" ? "degraded" : "healthy",
        syncStatus: tenant === "customer-zero" ? "syncing" : "synced",
        latencyMs: baseLatency * 0.5 + jitter(),
        throughput: tenant === "customer-zero" ? 320 : 80,
        errorRate: tenant === "customer-zero" ? 0.8 : 0.02,
        description: "Bidirectional Neon ↔ D1 sync with conflict resolution",
      },
      {
        id: "worker-ai",
        label: "Worker: AI Gateway",
        tier: "worker",
        status: "healthy",
        syncStatus: "synced",
        latencyMs: baseLatency * 0.6 + jitter(),
        throughput: tenant === "customer-zero" ? 160 : 40,
        errorRate: 0.03,
        description: "Routes LLM calls, manages prompt cache, rate limits",
      },
    ],
    links: [
      {
        id: "neon-d1",
        from: "neon",
        to: "d1",
        type: "tunnel",
        status: "healthy",
        latencyMs: baseLatency * 0.3,
        throughput: tenant === "customer-zero" ? 1080 : 280,
        label: "Tunnel Sync",
      },
      {
        id: "d1-gateway",
        from: "d1",
        to: "gateway",
        type: "query",
        status: "healthy",
        latencyMs: baseLatency * 0.15,
        throughput: tenant === "customer-zero" ? 960 : 240,
        label: "D1 Binding",
      },
      {
        id: "gateway-core",
        from: "gateway",
        to: "worker-core",
        type: "stream",
        status: "healthy",
        latencyMs: baseLatency * 0.1,
        throughput: tenant === "customer-zero" ? 480 : 120,
        label: "Route → Core",
      },
      {
        id: "gateway-sync",
        from: "gateway",
        to: "worker-sync",
        type: "stream",
        status: tenant === "customer-zero" ? "degraded" : "healthy",
        latencyMs: baseLatency * 0.2,
        throughput: tenant === "customer-zero" ? 320 : 80,
        label: "Route → Sync",
      },
      {
        id: "gateway-ai",
        from: "gateway",
        to: "worker-ai",
        type: "stream",
        status: "healthy",
        latencyMs: baseLatency * 0.15,
        throughput: tenant === "customer-zero" ? 160 : 40,
        label: "Route → AI",
      },
      {
        id: "d1-worker-sync",
        from: "d1",
        to: "worker-sync",
        type: "sync",
        status: tenant === "customer-zero" ? "degraded" : "healthy",
        latencyMs: baseLatency * 0.4,
        throughput: tenant === "customer-zero" ? 320 : 80,
        label: "Sync ↔ D1",
      },
    ],
    entities: [
      ...ROOT_ENTITIES.map((e) => ({
        ...e,
        category: "root" as const,
        status: "active" as const,
        records: Math.floor(Math.random() * 10000) + 500,
        relationships: Math.floor(Math.random() * 8) + 1,
      })),
      ...OPERATIONAL_PRIMITIVES.map((e) => ({
        ...e,
        category: "operational" as const,
        status: Math.random() > 0.1 ? ("active" as const) : ("inactive" as const),
        records: Math.floor(Math.random() * 5000) + 100,
        relationships: Math.floor(Math.random() * 4) + 1,
      })),
    ],
  };
}

// ─── Sub-components ────────────────────────────────────────────────────────

function HealthBadge({ status }: { status: HealthLevel }) {
  const style = HEALTH_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border",
        style.bg,
        style.text,
        style.border
      )}
    >
      {style.icon}
      {style.label}
    </span>
  );
}

function SyncBadge({ status }: { status: SyncStatus }) {
  const style = SYNC_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded",
        style.bg,
        style.text
      )}
    >
      {status === "syncing" && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
      {style.label}
    </span>
  );
}

function MetricPill({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium">
        {label}
      </span>
      <span className="text-sm font-semibold text-[var(--iw-text-strong)] font-mono tabular-nums">
        {value}
        {unit && <span className="text-[var(--iw-text-muted)] text-xs ml-0.5">{unit}</span>}
      </span>
    </div>
  );
}

// ─── Spine Node Card ──────────────────────────────────────────────────────

function SpineNodeCard({
  node,
  isExpanded,
  onToggle,
}: {
  node: SpineNode;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const tierMeta = TIER_META[node.tier];
  return (
    <div
      className={cn(
        "rounded-lg border transition-all",
        node.status === "healthy"
          ? "border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)]"
          : node.status === "degraded"
          ? "border-[var(--iw-gold)]/30 bg-[var(--iw-gold)]/5"
          : "border-[var(--iw-red)]/30 bg-[var(--iw-red)]/5"
      )}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-3 text-left"
      >
        <div
          className={cn(
            "flex items-center justify-center w-8 h-8 rounded-lg",
            tierMeta.bgColor
          )}
        >
          <span className={tierMeta.color}>{tierMeta.icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[var(--iw-text-strong)] truncate">
              {node.label}
            </span>
            <HealthBadge status={node.status} />
            <SyncBadge status={node.syncStatus} />
          </div>
          <span className="text-xs text-[var(--iw-text-muted)] block truncate mt-0.5">
            {tierMeta.label}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-[var(--iw-text-muted)]">
          <MetricPill label="Latency" value={node.latencyMs.toFixed(1)} unit="ms" />
          <MetricPill label="RPS" value={node.throughput.toLocaleString()} />
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-[var(--iw-text-ghost)]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[var(--iw-text-ghost)]" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-3 pb-3 border-t border-[var(--iw-border-subtle)]">
          <p className="text-xs text-[var(--iw-text-muted)] mt-2 mb-3">
            {node.description}
          </p>
          <div className="grid grid-cols-4 gap-3">
            <MetricPill label="Latency" value={node.latencyMs.toFixed(1)} unit="ms" />
            <MetricPill label="Throughput" value={node.throughput.toLocaleString()} unit="rps" />
            <MetricPill label="Error Rate" value={(node.errorRate * 100).toFixed(2)} unit="%" />
            <MetricPill
              label="Last Sync"
              value={node.lastSync ?? "—"}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Flow Arrow ────────────────────────────────────────────────────────────

function FlowArrow({ link, isExpanded }: { link: SpineLink; isExpanded: boolean }) {
  const statusColor =
    link.status === "healthy"
      ? "border-[var(--iw-status-success)]/40"
      : link.status === "degraded"
      ? "border-[var(--iw-gold)]/40"
      : "border-[var(--iw-red)]/40";
  const dotColor =
    link.status === "healthy"
      ? "bg-[var(--iw-status-success)]"
      : link.status === "degraded"
      ? "bg-[var(--iw-gold)]"
      : "bg-[var(--iw-red)]";

  return (
    <div className="flex flex-col items-center py-1">
      <div className={cn("w-px h-4 border-l-2 border-dashed", statusColor)} />
      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--iw-paper-warm)] border border-[var(--iw-border-subtle)]">
        <div className={cn("w-1.5 h-1.5 rounded-full", dotColor)} />
        <span className="text-[10px] font-medium text-[var(--iw-text-muted)]">
          {link.label}
        </span>
        {isExpanded && (
          <span className="text-[10px] text-[var(--iw-text-ghost)] font-mono">
            {link.latencyMs.toFixed(1)}ms
          </span>
        )}
      </div>
      <ArrowDown className="w-3 h-3 text-[var(--iw-text-ghost)]" />
    </div>
  );
}

// ─── Entity Graph Panel ────────────────────────────────────────────────────

function EntityGraphPanel({
  entities,
  isExpanded,
  onToggle,
}: {
  entities: EntityNode[];
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const rootEntities = entities.filter((e) => e.category === "root");
  const operationalEntities = entities.filter((e) => e.category === "operational");

  const domainGroups = useMemo(() => {
    const groups: Record<string, EntityNode[]> = {};
    for (const e of entities) {
      if (!groups[e.domain]) groups[e.domain] = [];
      groups[e.domain].push(e);
    }
    return groups;
  }, [entities]);

  return (
    <div className="rounded-lg border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)]">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 p-3 text-left"
      >
        <Network className="w-4 h-4 text-[var(--iw-forest-mid)]" />
        <span className="text-sm font-semibold text-[var(--iw-text-strong)]">
          Entity Graph
        </span>
        <span className="text-xs text-[var(--iw-text-muted)]">
          {rootEntities.length} root · {operationalEntities.length} ops
        </span>
        <div className="flex-1" />
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-[var(--iw-text-ghost)]" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[var(--iw-text-ghost)]" />
        )}
      </button>

      {isExpanded && (
        <div className="px-3 pb-3 border-t border-[var(--iw-border-subtle)]">
          {/* Domain grouping */}
          {Object.entries(domainGroups).map(([domain, domainEntities]) => (
            <div key={domain} className="mt-3">
              <h4 className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium mb-1.5">
                {domain}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {domainEntities.map((entity) => (
                  <div
                    key={entity.id}
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors",
                      entity.status === "active"
                        ? "bg-[var(--iw-paper)] border-[var(--iw-border-subtle)] text-[var(--iw-text-default)] hover:border-[var(--iw-forest)]"
                        : entity.status === "migrating"
                        ? "bg-[var(--iw-gold)]/5 border-[var(--iw-gold)]/20 text-[var(--iw-gold)]"
                        : "bg-[var(--iw-paper-warm)] border-[var(--iw-border-subtle)] text-[var(--iw-text-muted)]"
                    )}
                  >
                    {entity.category === "root" ? (
                      <Database className="w-3 h-3 text-[var(--iw-forest-mid)]" />
                    ) : (
                      <Zap className="w-3 h-3 text-[var(--iw-gold)]" />
                    )}
                    <span className="font-medium">{entity.name}</span>
                    <span className="text-[var(--iw-text-ghost)] font-mono">
                      {entity.records.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Summary stats */}
          <div className="mt-3 pt-2 border-t border-[var(--iw-border-subtle)] grid grid-cols-3 gap-2">
            <MetricPill
              label="Total Entities"
              value={entities.length.toString()}
            />
            <MetricPill
              label="Active"
              value={entities.filter((e) => e.status === "active").length.toString()}
            />
            <MetricPill
              label="Relationships"
              value={entities.reduce((sum, e) => sum + e.relationships, 0).toString()}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Relationship Legend ───────────────────────────────────────────────────

function RelationshipLegend() {
  const types = [
    { type: "tunnel", label: "Tunnel Sync", icon: <GitBranch className="w-3 h-3" /> },
    { type: "query", label: "D1 Query", icon: <Database className="w-3 h-3" /> },
    { type: "stream", label: "Stream Route", icon: <Zap className="w-3 h-3" /> },
    { type: "sync", label: "Bidirectional", icon: <RefreshCw className="w-3 h-3" /> },
  ];

  return (
    <div className="flex items-center gap-3 px-3 py-2 bg-[var(--iw-paper-warm)] rounded-lg border border-[var(--iw-border-subtle)]">
      <span className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium">
        Links:
      </span>
      {types.map((t) => (
        <div key={t.type} className="flex items-center gap-1 text-[var(--iw-text-muted)]">
          {t.icon}
          <span className="text-[10px]">{t.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Data Flow Summary ─────────────────────────────────────────────────────

function DataFlowSummary({
  data,
  syncLag,
}: {
  data: SpineNetworkData;
  syncLag: number;
}) {
  return (
    <div className="grid grid-cols-4 gap-3">
      <div className="rounded-lg border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)] p-3">
        <div className="flex items-center gap-1.5 mb-1">
          <Activity className="w-3.5 h-3.5 text-[var(--iw-forest-mid)]" />
          <span className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium">
            Overall Health
          </span>
        </div>
        <HealthBadge status={data.overallHealth} />
      </div>
      <div className="rounded-lg border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)] p-3">
        <div className="flex items-center gap-1.5 mb-1">
          <Timer className="w-3.5 h-3.5 text-[var(--iw-gold)]" />
          <span className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium">
            Sync Lag
          </span>
        </div>
        <span className="text-lg font-semibold text-[var(--iw-text-strong)] font-mono tabular-nums">
          {syncLag.toFixed(1)}
          <span className="text-xs text-[var(--iw-text-muted)] ml-0.5">s</span>
        </span>
      </div>
      <div className="rounded-lg border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)] p-3">
        <div className="flex items-center gap-1.5 mb-1">
          <TrendingUp className="w-3.5 h-3.5 text-[var(--iw-forest-mid)]" />
          <span className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium">
            Total RPS
          </span>
        </div>
        <span className="text-lg font-semibold text-[var(--iw-text-strong)] font-mono tabular-nums">
          {data.totalThroughput.toLocaleString()}
        </span>
      </div>
      <div className="rounded-lg border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)] p-3">
        <div className="flex items-center gap-1.5 mb-1">
          <Shield className="w-3.5 h-3.5 text-[var(--iw-slate-mid)]" />
          <span className="text-[10px] uppercase tracking-wider text-[var(--iw-text-muted)] font-medium">
            Error Budget
          </span>
        </div>
        <span className="text-lg font-semibold text-[var(--iw-text-strong)] font-mono tabular-nums">
          99.9
          <span className="text-xs text-[var(--iw-text-muted)] ml-0.5">%</span>
        </span>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

interface SpineNetworkViewProps {
  /** Tenant scope */
  tenant?: TenantScope;
  /** Auto-refresh interval in ms (0 = disabled) */
  refreshInterval?: number;
  /** Called when a node is selected */
  onNodeSelect?: (node: SpineNode) => void;
  /** Called when an entity is selected */
  onEntitySelect?: (entity: EntityNode) => void;
  /** Additional class names */
  className?: string;
}

export function SpineNetworkView({
  tenant: initialTenant = "development",
  refreshInterval = 30000,
  onNodeSelect,
  onEntitySelect,
  className,
}: SpineNetworkViewProps) {
  const [tenant, setTenant] = useState<TenantScope>(initialTenant);
  const [data, setData] = useState<SpineNetworkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [showEntityGraph, setShowEntityGraph] = useState(false);
  const [showFlowDetails, setShowFlowDetails] = useState(false);

  // Fetch / generate data
  const fetchData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        // In production this would be: apiFetch(`/api/spine/network?tenant=${tenant}`)
        // For now we generate mock data
        await new Promise((r) => setTimeout(r, isRefresh ? 300 : 600));
        const mockData = generateMockData(tenant);
        setData(mockData);
      } catch {
        // On error, keep previous data if refreshing
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [tenant]
  );

  // Initial fetch + auto-refresh
  useEffect(() => {
    fetchData();
    if (refreshInterval <= 0) return;
    const id = setInterval(() => fetchData(true), refreshInterval);
    return () => clearInterval(id);
  }, [fetchData, refreshInterval]);

  // Tenant change resets
  useEffect(() => {
    setExpandedNodes(new Set());
  }, [tenant]);

  const toggleNode = useCallback((id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Group nodes by tier for vertical layout
  const nodesByTier = useMemo(() => {
    if (!data) return [];
    const tiers: SpineNode["tier"][] = ["canonical", "binding", "gateway", "worker"];
    return tiers
      .map((tier) => ({
        tier,
        nodes: data.nodes.filter((n) => n.tier === tier),
      }))
      .filter((g) => g.nodes.length > 0);
  }, [data]);

  // Links grouped by source tier for flow arrows
  const linksByTier = useMemo(() => {
    if (!data) return [];
    const tierOrder: SpineNode["tier"][] = ["canonical", "binding", "gateway", "worker"];
    return tierOrder.slice(0, -1).map((tier, i) => {
      const nextTier = tierOrder[i + 1];
      const fromIds = data.nodes.filter((n) => n.tier === tier).map((n) => n.id);
      return {
        fromTier: tier,
        toTier: nextTier,
        links: data.links.filter((l) => fromIds.includes(l.from)),
      };
    });
  }, [data]);

  if (loading && !data) {
    return (
      <div className={cn("rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)] p-8", className)}>
        <div className="flex items-center justify-center gap-3 text-[var(--iw-text-muted)]">
          <Loader2 className="w-5 h-5 animate-spin text-[var(--iw-forest-mid)]" />
          <span className="text-sm">Loading Spine network…</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={cn("rounded-xl border border-[var(--iw-red)]/20 bg-[var(--iw-red)]/5 p-8", className)}>
        <div className="flex items-center justify-center gap-3 text-[var(--iw-red)]">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">Failed to load Spine network data</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-surface-raised)] overflow-hidden",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-[var(--iw-forest)]" />
          <h2 className="text-base font-semibold text-[var(--iw-text-strong)]">
            Spine Network
          </h2>
          <HealthBadge status={data.overallHealth} />
        </div>

        <div className="flex items-center gap-2">
          {/* Tenant selector */}
          <div className="flex items-center bg-[var(--iw-paper)] rounded-lg border border-[var(--iw-border-subtle)] p-0.5">
            {TENANT_PROFILES.map((tp) => (
              <button
                key={tp.id}
                onClick={() => setTenant(tp.id as TenantScope)}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium rounded-md transition-all",
                  tenant === tp.id
                    ? "bg-[var(--iw-forest)] text-[var(--iw-paper)]"
                    : "text-[var(--iw-text-muted)] hover:text-[var(--iw-text-default)]"
                )}
                title={tp.description}
              >
                {tp.name}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="p-1.5 rounded-md text-[var(--iw-text-muted)] hover:text-[var(--iw-text-default)] hover:bg-[var(--iw-overlay-medium)] transition-colors"
            title="Refresh"
          >
            <RefreshCw
              className={cn("w-4 h-4", refreshing && "animate-spin")}
            />
          </button>

          {/* Toggle flow details */}
          <button
            onClick={() => setShowFlowDetails(!showFlowDetails)}
            className={cn(
              "p-1.5 rounded-md transition-colors",
              showFlowDetails
                ? "bg-[var(--iw-forest)]/10 text-[var(--iw-forest)]"
                : "text-[var(--iw-text-muted)] hover:text-[var(--iw-text-default)] hover:bg-[var(--iw-overlay-medium)]"
            )}
            title="Toggle flow details"
          >
            {showFlowDetails ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Data Flow Summary */}
      <div className="px-4 pt-3">
        <DataFlowSummary data={data} syncLag={data.syncLag} />
      </div>

      {/* Relationship Legend */}
      <div className="px-4 pt-3">
        <RelationshipLegend />
      </div>

      {/* Network Topology — vertical flow */}
      <div className="px-4 pt-3 pb-2">
        <div className="space-y-0">
          {nodesByTier.map((tierGroup, tierIdx) => (
            <React.Fragment key={tierGroup.tier}>
              {/* Tier nodes */}
              <div className="space-y-1.5">
                {tierGroup.nodes.map((node) => (
                  <div key={node.id} onClick={() => onNodeSelect?.(node)}>
                    <SpineNodeCard
                      node={node}
                      isExpanded={expandedNodes.has(node.id)}
                      onToggle={() => toggleNode(node.id)}
                    />
                  </div>
                ))}
              </div>

              {/* Flow arrows to next tier */}
              {tierIdx < nodesByTier.length - 1 && (
                <div className="py-1">
                  {linksByTier[tierIdx]?.links.map((link) => (
                    <FlowArrow
                      key={link.id}
                      link={link}
                      isExpanded={showFlowDetails}
                    />
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Entity Graph */}
      <div className="px-4 pb-4">
        <EntityGraphPanel
          entities={data.entities}
          isExpanded={showEntityGraph}
          onToggle={() => setShowEntityGraph(!showEntityGraph)}
        />
      </div>
    </div>
  );
}

export default SpineNetworkView;
