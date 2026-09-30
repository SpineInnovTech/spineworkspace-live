"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
} from "lucide-react";

interface KpiMetric {
  id: string;
  label: string;
  value: string;
  target?: string;
  change: string;
  trend: "up" | "down" | "neutral";
  isPositive: boolean;
}

interface AlertSignal {
  id: string;
  title: string;
  description: string;
  severity: "urgent" | "warning" | "info";
  time: string;
}

interface PriorityTask {
  id: string;
  title: string;
  dueDate: string;
  status: "pending" | "in_progress" | "review";
  assignedTo?: string;
}

interface SpineItem {
  id?: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
  updated_at?: string;
}

export interface BusinessContextSnapshot {
  kpis: SpineItem[];
  signals: SpineItem[];
  work: SpineItem[];
  /** canonical read plane answered; false = degraded (never substituted) */
  connected: boolean;
  loading: boolean;
  /**
   * Canonical domain this snapshot was fetched for (undefined = the
   * tenant-wide executive projection). A snapshot only satisfies a
   * dashboard requesting the same domain — mismatches refetch so a
   * projection switch never renders the prior domain's records.
   */
  domain?: string;
}

/**
 * Shared snapshot context. HomeIAView already fetches the Business Context
 * projection for its overview sections — it provides the same response here
 * so the mounted role dashboard reuses one fetch instead of issuing a
 * second request (and a second set of upstream reads).
 */
const DashboardSnapshotContext = createContext<BusinessContextSnapshot | null>(null);

export function DashboardSnapshotProvider({
  value,
  children,
}: {
  value: BusinessContextSnapshot;
  children: React.ReactNode;
}) {
  return (
    <DashboardSnapshotContext.Provider value={value}>
      {children}
    </DashboardSnapshotContext.Provider>
  );
}

/**
 * Sidebar slug → canonical KPIDomain. Founder/executive renders the
 * tenant-wide executive view (no domain filter); every other role is
 * scoped server-side to its canonical domain.
 */
const SLUG_DOMAIN: Record<string, string> = {
  sales: "Sales",
  cs: "CustomerSuccess",
  "customer-success": "CustomerSuccess",
  "account-success": "CustomerSuccess",
  success: "CustomerSuccess",
  support: "Support",
  "customer-support": "Support",
  revops: "RevOps",
  "rev-ops": "RevOps",
  "revenue-operations": "RevOps",
  marketing: "Marketing",
  growth: "Marketing",
  finance: "Finance",
  finops: "Finance",
  operations: "Operations",
  ops: "Operations",
  bizops: "Operations",
  businessops: "Operations",
  engineering: "Engineering",
  technology: "Engineering",
  productengineering: "Engineering",
  eng: "Engineering",
  product: "Product",
  people: "People",
  hr: "People",
  "human-resources": "People",
  legal: "Legal",
  admin: "Platform",
  administration: "Platform",
  "it-admin": "Platform",
  it: "Platform",
  platform: "Platform",
};

export function domainForSlug(slug: string): string | undefined {
  return SLUG_DOMAIN[slug];
}

/**
 * Slugs that legitimately render the tenant-wide executive projection.
 * Everything else must resolve to a canonical domain — an unrecognized
 * projection slug fails closed (renders nothing) instead of widening to
 * the founder view.
 */
const TENANT_WIDE_SLUGS = new Set([
  "founder",
  "executive",
  "strategy",
  "ceo",
  "owner",
  "home",
]);

export type ProjectionScope =
  | { kind: "tenant" }
  | { kind: "domain"; domain: string }
  | { kind: "unknown" };

export function projectionScopeForSlug(slug: string): ProjectionScope {
  if (TENANT_WIDE_SLUGS.has(slug)) return { kind: "tenant" };
  const domain = domainForSlug(slug);
  return domain ? { kind: "domain", domain } : { kind: "unknown" };
}

/* ── Canonical field mapping ──────────────────────────────────────── */

function toDate(v: unknown): Date | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v === "string" && v) {
    // Normalize timestamp strings lacking a zone designator to UTC —
    // Postgres/D1 serializations like "2026-09-29 12:00:00" would
    // otherwise parse in the browser's local zone.
    const iso = /[zZ]|[+-]\d{2}:?\d{2}$/.test(v) ? v : v.replace(" ", "T") + "Z";
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function relativeTime(v: unknown): string {
  const d = toDate(v);
  if (!d) return "";
  const mins = Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function shortDate(v: unknown): string {
  const d = toDate(v);
  return d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
}

function str(v: unknown): string | undefined {
  if (typeof v === "string" && v) return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return undefined;
}

function num(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const n = Number(str(v));
  return Number.isFinite(n) ? n : undefined;
}

function formatValue(value: number, unit?: string, currency?: string): string {
  const formatted = Math.abs(value) >= 1000
    ? value.toLocaleString("en-US", { maximumFractionDigits: 1 })
    : Number.isInteger(value)
      ? String(value)
      : value.toFixed(1);
  if (currency === "USD" || unit === "USD") return `$${formatted}`;
  if (unit === "%") return `${formatted}%`;
  if (unit && ["days", "score", "count"].includes(unit)) return unit === "count" ? formatted : `${formatted} ${unit}`;
  return unit ? `${formatted}${unit}` : formatted;
}

function mapKpi(e: SpineItem): KpiMetric | null {
  const d = e.data ?? {};
  const value = num(d.value) ?? num(d.current_value);
  // Never substitute lifecycle status for a measurement — a KPI without
  // a canonical value is skipped, not mislabeled.
  if (value === undefined) return null;
  const unit = str(d.unit);
  const currency = str(d.currency);
  const target = num(d.target_value) ?? num(d.target);
  const previous = num(d.previous_value);
  const delta = previous !== undefined ? value - previous : undefined;

  // Canonical trend vocabularies stay distinct: `up`/`down`/`flat` are
  // movement directions; `improving`/`degrading` are semantic health
  // judgements from the evaluator, not directions. For semantic trends
  // the arrow derives from the actual previous-value delta (a churn KPI
  // can be "improving" while moving down).
  const rawTrend = (str(d.trend) ?? "").toLowerCase();
  const semanticHealth =
    rawTrend === "improving" ? true : rawTrend === "degrading" ? false : undefined;
  const trend: KpiMetric["trend"] =
    rawTrend === "up" || rawTrend === "down"
      ? (rawTrend as "up" | "down")
      : delta !== undefined && delta !== 0
        ? delta > 0
          ? "up"
          : "down"
        : "neutral";

  // Canonical direction governs coloring: for lower_is_better metrics an
  // "up" movement is adverse, not favorable. Canonical status wins when
  // the evaluator has already judged the measurement; semantic trend is
  // the next authority; movement+direction is the fallback.
  const status = (str(d.status) ?? "").toLowerCase();
  const isPositive =
    status === "on_track" || status === "achieved"
      ? true
      : status === "at_risk" || status === "breached"
        ? false
        : semanticHealth !== undefined
          ? semanticHealth
          : trend === "neutral"
            ? true
            : (trend === "up") !== (str(d.direction) === "lower_is_better");

  return {
    id: e.id ?? str(d.metric_key) ?? `${str(d.domain)}:${e.name}`,
    label: e.name ?? "KPI",
    value: formatValue(value, unit, currency),
    target: target !== undefined ? formatValue(target, unit, currency) : undefined,
    change:
      delta !== undefined
        ? `${delta > 0 ? "+" : ""}${unit === "%" ? delta.toFixed(1) + "pt" : delta.toLocaleString("en-US", { maximumFractionDigits: 1 })}`
        : "",
    trend,
    isPositive,
  };
}

function mapSignal(s: SpineItem): AlertSignal {
  const d = s.data ?? {};
  const rawSev = (str(d.severity) ?? str(d.priority) ?? "info").toLowerCase();
  return {
    id: s.id ?? "",
    title: s.name ?? "Signal",
    description: str(d.description) ?? "",
    severity:
      rawSev === "critical" || rawSev === "urgent" || rawSev === "high"
        ? "urgent"
        : rawSev === "medium" || rawSev === "warning"
          ? "warning"
          : "info",
    time: relativeTime(s.updated_at ?? d.last_seen_at),
  };
}

function mapTask(e: SpineItem): PriorityTask {
  const d = e.data ?? {};
  const rawStatus = (str(d.status) ?? e.status ?? "pending").toLowerCase();
  return {
    id: e.id ?? "",
    title: e.name ?? str(d.objective) ?? "Work item",
    // Canonical due_at — absent stays absent; no synthesized deadline.
    dueDate: shortDate(d.due_at ?? d.due_date ?? d.deadline) || relativeTime(e.updated_at),
    status:
      rawStatus === "in_progress" || rawStatus === "active"
        ? "in_progress"
        : rawStatus === "waiting_approval" ||
            rawStatus === "waiting_input" ||
            rawStatus === "blocked"
          ? "review"
          : "pending", // draft | ready
    assignedTo: str(d.owner_id),
  };
}

const EMPTY_SNAPSHOT: BusinessContextSnapshot = {
  kpis: [],
  signals: [],
  work: [],
  connected: false,
  loading: true,
};

function useContextDashboard(domain?: string): {
  kpis: KpiMetric[];
  alerts: AlertSignal[];
  tasks: PriorityTask[];
  connected: boolean;
  loading: boolean;
} {
  const snapshot = useContext(DashboardSnapshotContext);
  // A provider snapshot only satisfies this dashboard when it was fetched
  // for the same domain — a mismatched snapshot is stale prior-domain data.
  const matching = snapshot && snapshot.domain === domain ? snapshot : null;
  const [own, setOwn] = useState<BusinessContextSnapshot>({ ...EMPTY_SNAPSHOT, domain });

  useEffect(() => {
    if (matching) return; // parent-provided snapshot — no second fetch
    let cancelled = false;
    // Clear immediately on domain change so prior-domain records are
    // never rendered while the new projection loads.
    setOwn({ ...EMPTY_SNAPSHOT, domain });
    const qs = domain ? `?domain=${encodeURIComponent(domain)}` : "";
    fetch(`/api/spine/business-context${qs}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled) return;
        const body = json as {
          businessContext?: {
            kpis?: SpineItem[];
            signals?: SpineItem[];
            work?: SpineItem[];
          };
          source?: string;
          degraded?: boolean;
        } | null;
        const bc = body?.businessContext ?? {};
        setOwn({
          kpis: Array.isArray(bc.kpis) ? bc.kpis : [],
          signals: Array.isArray(bc.signals) ? bc.signals : [],
          work: Array.isArray(bc.work) ? bc.work : [],
          // Connected reflects canonical-read health only — edge rows
          // never turn a degraded canonical read into a green state.
          connected: body?.degraded === false,
          loading: false,
          domain,
        });
      })
      .catch(() => {
        if (!cancelled)
          setOwn({ ...EMPTY_SNAPSHOT, loading: false, connected: false, domain });
      });
    return () => {
      cancelled = true;
    };
  }, [domain, matching]);

  const src = matching ?? (own.domain === domain ? own : EMPTY_SNAPSHOT);
  return {
    kpis: src.kpis.map(mapKpi).filter((k): k is KpiMetric => k !== null),
    alerts: src.signals.map(mapSignal),
    tasks: src.work.map(mapTask),
    connected: src.connected,
    loading: src.loading,
  };
}

/* ── Sections ─────────────────────────────────────────────────────── */

function MetricCard({ metric }: { metric: KpiMetric }) {
  return (
    <Card className="p-4 bg-card border-border/80 shadow-xs hover:border-border transition-colors">
      <div className="flex items-center justify-between pb-1">
        <span className="text-xs font-medium text-muted-foreground">{metric.label}</span>
        <div
          className={`flex items-center gap-0.5 text-xs font-semibold ${
            metric.isPositive ? "text-emerald-500" : "text-amber-500"
          }`}
        >
          {metric.trend === "up" ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : metric.trend === "down" ? (
            <TrendingDown className="w-3.5 h-3.5" />
          ) : null}
          {metric.change}
        </div>
      </div>
      <div className="text-2xl font-bold tracking-tight text-foreground">{metric.value}</div>
      {metric.target && (
        <div className="text-[11px] text-muted-foreground/80 mt-1">Target: {metric.target}</div>
      )}
    </Card>
  );
}

function AlertsSection({ alerts, loading }: { alerts: AlertSignal[]; loading: boolean }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Signals & At-Risk Alerts
          </CardTitle>
          <Badge variant="secondary" className="text-[11px]">
            {alerts.length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {alerts.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {loading ? "Loading signals…" : "No live signals reported."}
          </p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start justify-between p-2.5 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors text-xs"
            >
              <div className="space-y-0.5 pr-2">
                <div className="font-medium text-foreground flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      alert.severity === "urgent"
                        ? "bg-rose-500 animate-pulse"
                        : alert.severity === "warning"
                          ? "bg-amber-500"
                          : "bg-blue-500"
                    }`}
                  />
                  {alert.title}
                </div>
                {alert.description && (
                  <p className="text-muted-foreground text-[11px] leading-relaxed">
                    {alert.description}
                  </p>
                )}
              </div>
              {alert.time && (
                <span className="text-[10px] text-muted-foreground flex-shrink-0">{alert.time}</span>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function TasksSection({ tasks, loading }: { tasks: PriorityTask[]; loading: boolean }) {
  return (
    <Card className="border-border/80 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            Priority Work Queue
          </CardTitle>
          <Badge variant="outline" className="text-[11px]">
            {tasks.length} Open
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {tasks.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {loading ? "Loading work…" : "No open work reported."}
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors text-xs"
            >
              <div className="font-medium text-foreground truncate pr-2">{task.title}</div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {task.dueDate && (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.dueDate}
                  </span>
                )}
                <Badge
                  variant={task.status === "in_progress" ? "default" : "secondary"}
                  className="text-[10px] uppercase font-mono px-1.5 py-0"
                >
                  {task.status.replace("_", " ")}
                </Badge>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function DashboardShell({
  title,
  subtitle,
  domain,
}: {
  title: string;
  subtitle: string;
  domain?: string;
}) {
  const { kpis, alerts, tasks, connected, loading } = useContextDashboard(domain);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        <Badge variant="outline" className="text-xs gap-1.5 py-1">
          <Database className="w-3.5 h-3.5 text-primary" />
          {loading ? "Spine: checking…" : connected ? "Spine: connected" : "Spine: unavailable"}
        </Badge>
      </div>

      {loading ? (
        <p className="text-xs text-muted-foreground py-6 text-center">Loading business context…</p>
      ) : kpis.length === 0 ? (
        <Card className="p-6 border-dashed">
          <p className="text-sm text-muted-foreground text-center">
            {domain
              ? `No ${domain} KPIs reported yet — they appear here when Spine reports them.`
              : "No KPIs reported yet — they appear here when Spine reports them."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {kpis.map((kpi) => (
            <MetricCard key={kpi.id} metric={kpi} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} loading={loading} />
        <TasksSection tasks={tasks} loading={loading} />
      </div>
    </div>
  );
}

/** Shared Spine-backed shell for canonical domains without a bespoke dashboard. */
export function DomainDashboard({
  title,
  subtitle,
  domain,
}: {
  title: string;
  subtitle: string;
  domain: string;
}) {
  return <DashboardShell title={title} subtitle={subtitle} domain={domain} />;
}

// 1. Founder Dashboard (Strategic Command Center) — tenant-wide executive view
export function FounderDashboard() {
  return (
    <DashboardShell
      title="Executive Command Center"
      subtitle="Real-time strategic overview, live SaaS metrics, and cross-domain health."
    />
  );
}

// 2. Sales Dashboard (Pipeline Command Center)
export function SalesDashboard() {
  return (
    <DashboardShell
      title="Sales Pipeline Command"
      subtitle="Active revenue pipeline, deal velocity, and quota pacing."
      domain="Sales"
    />
  );
}

// 3. Customer Success Dashboard (Retention & Health)
export function CSDashboard() {
  return (
    <DashboardShell
      title="Customer Success & Retention Hub"
      subtitle="Portfolio health scores, renewal pipeline, and customer sentiment signals."
      domain="CustomerSuccess"
    />
  );
}

// 4. Marketing Dashboard (Demand & Reach)
export function MarketingDashboard() {
  return (
    <DashboardShell
      title="Marketing & Demand Generation"
      subtitle="Acquisition pipeline, CAC efficiency, content reach, and brand health."
      domain="Marketing"
    />
  );
}

// 5. Finance Dashboard (Cash & Margin)
export function FinanceDashboard() {
  return (
    <DashboardShell
      title="Financial Operations & Cash Flow"
      subtitle="Runway monitoring, billing operations, collections, and margin analysis."
      domain="Finance"
    />
  );
}

// 6. Operations Dashboard (Process & Velocity)
export function OperationsDashboard() {
  return (
    <DashboardShell
      title="Business Operations Hub"
      subtitle="Cross-functional process velocity, throughput bottlenecks, and automation."
      domain="Operations"
    />
  );
}

// 7. Product Dashboard (Strategy & Engagement)
export function ProductDashboard() {
  return (
    <DashboardShell
      title="Product Strategy & Engagement"
      subtitle="Feature telemetry, cohort retention, product roadmap, and customer feedback."
      domain="Product"
    />
  );
}

// 8. Engineering Dashboard (Health & Delivery)
export function EngineeringDashboard() {
  return (
    <DashboardShell
      title="Engineering Health & Delivery"
      subtitle="DORA metrics, system reliability, CI/CD pipeline, and technical debt index."
      domain="Engineering"
    />
  );
}

// 9. Admin Dashboard (Governance & Control)
export function AdminDashboard() {
  return (
    <DashboardShell
      title="Platform Administration & Governance"
      subtitle="Tenant provisioning, connected integrations, governance controls, and audit logs."
      domain="Platform"
    />
  );
}
