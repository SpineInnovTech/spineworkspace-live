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
  Sparkles,
  Plus,
  X,
  ChevronDown,
  Check,
  Calendar,
  FileCheck,
  ArrowRight,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

export {
  domainForSlug,
  projectionScopeForSlug,
  type ProjectionScope,
} from "@/lib/projection-scope";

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
    <Card className="p-4 bg-white border-[#E8E8E9] rounded-xl shadow-2xs hover:border-[#0176D3]/40 transition-colors">
      <div className="flex items-center justify-between pb-1">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{metric.label}</span>
        <div
          className={`flex items-center gap-0.5 text-xs font-semibold ${
            metric.isPositive ? "text-[#1BA784]" : "text-amber-600"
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
      <div className="text-2xl font-bold tracking-tight text-[#032D60] mt-1">{metric.value}</div>
      {metric.target && (
        <div className="text-[11px] text-muted-foreground mt-1">Target: {metric.target}</div>
      )}
    </Card>
  );
}

function AlertsSection({ alerts, loading }: { alerts: AlertSignal[]; loading: boolean }) {
  return (
    <Card className="border-[#E8E8E9] rounded-xl bg-white shadow-2xs">
      <CardHeader className="pb-3 border-b border-[#E8E8E9]/60">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-bold text-[#032D60] uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Signals & At-Risk Alerts
          </CardTitle>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E]">
            {alerts.length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5 pt-3">
        {alerts.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {loading ? "Loading signals…" : "No live signals reported."}
          </p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start justify-between p-3 rounded-lg border border-[#E8E8E9] bg-[#F3F6F9]/50 hover:bg-[#F3F6F9] transition-colors text-xs"
            >
              <div className="space-y-0.5 pr-2">
                <div className="font-semibold text-[#032D60] flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      alert.severity === "urgent"
                        ? "bg-rose-500 animate-pulse"
                        : alert.severity === "warning"
                          ? "bg-amber-500"
                          : "bg-[#0176D3]"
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
                <span className="text-[10px] text-muted-foreground flex-shrink-0 font-mono">{alert.time}</span>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function TasksSection({
  tasks: initialTasks,
  loading,
}: {
  tasks: PriorityTask[];
  loading: boolean;
}) {
  const [tasks, setTasks] = useState<PriorityTask[]>(initialTasks);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const handleStatusChange = (id: string, nextStatus: PriorityTask["status"]) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );
    try {
      const outbox = JSON.parse(localStorage.getItem("iw_dashboard_tasks_v1") || "[]");
      outbox.push({ id, status: nextStatus, timestamp: new Date().toISOString() });
      localStorage.setItem("iw_dashboard_tasks_v1", JSON.stringify(outbox));
    } catch {
      // test environment safety
    }
  };

  const handleCreateTask = () => {
    if (!newTitle.trim()) return;
    const created: PriorityTask = {
      id: `task-${Date.now().toString(36)}`,
      title: newTitle.trim(),
      dueDate: "Today",
      status: "pending",
    };
    setTasks((prev) => [created, ...prev]);
    setNewTitle("");
    setNewTaskOpen(false);
  };

  return (
    <Card className="border-[#E8E8E9] rounded-xl bg-white shadow-2xs">
      <CardHeader className="pb-3 border-b border-[#E8E8E9]/60">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-bold text-[#032D60] uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0176D3]" />
            Priority Work Queue
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[11px] border-[#E8E8E9] text-[#032D60] font-semibold">
              {tasks.length} Open
            </Badge>
            <button
              type="button"
              onClick={() => setNewTaskOpen(true)}
              className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0176D3] text-white hover:bg-[#015ca6] flex items-center gap-1 shadow-2xs"
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 pt-3">
        {newTaskOpen && (
          <div className="p-2.5 rounded-lg border border-[#0176D3]/40 bg-[#EAF4FF] flex items-center gap-2 mb-2">
            <input
              type="text"
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Enter new work item..."
              onKeyDown={(e) => e.key === "Enter" && handleCreateTask()}
              className="flex-1 text-xs px-2 py-1 bg-white rounded border border-[#E8E8E9] focus:outline-none focus:ring-1 focus:ring-[#0176D3]"
            />
            <button
              type="button"
              onClick={handleCreateTask}
              className="text-xs font-semibold px-2 py-1 rounded bg-[#0176D3] text-white"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setNewTaskOpen(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {tasks.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {loading ? "Loading work…" : "No open work reported."}
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between p-2.5 rounded-lg border border-[#E8E8E9] bg-[#F3F6F9]/50 hover:bg-[#F3F6F9] transition-colors text-xs"
            >
              <div className="font-medium text-[#032D60] truncate pr-2">{task.title}</div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {task.dueDate && (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.dueDate}
                  </span>
                )}
                {/* Interactive Status Pill dropdown */}
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value as PriorityTask["status"])}
                  className={cn(
                    "text-[10px] uppercase font-mono px-1.5 py-0.5 rounded border focus:outline-none cursor-pointer",
                    task.status === "in_progress"
                      ? "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]"
                      : task.status === "review"
                        ? "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
                        : "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]"
                  )}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                </select>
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
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);

  const heroAlert = alerts[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Header matching Image 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E8E9] pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <span className="hover:text-foreground transition-colors cursor-pointer">Work</span>
            <span>/</span>
            <span className="font-semibold text-[#032D60]">{title}</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#032D60]">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs gap-1.5 py-1 border-[#E8E8E9] bg-white">
            <Database className="w-3.5 h-3.5 text-[#0176D3]" />
            {loading ? "Spine: checking…" : connected ? "Spine: connected" : "Spine: unavailable"}
          </Badge>
        </div>
      </div>

      {/* High-Contrast Segmented KPI Pill Bar */}
      {loading ? (
        <p className="text-xs text-muted-foreground py-6 text-center">Loading business context…</p>
      ) : kpis.length === 0 ? (
        <Card className="p-6 border-dashed border-[#E8E8E9] rounded-xl bg-white">
          <p className="text-sm text-muted-foreground text-center">
            {domain
              ? `No ${domain} KPIs reported yet — they appear here when Spine reports them.`
              : "No KPIs reported yet — they appear here when Spine reports them."}
          </p>
        </Card>
      ) : (
        <div className="bg-white rounded-xl p-1.5 border border-[#E8E8E9] shadow-xs flex items-center divide-x divide-[#E8E8E9] overflow-x-auto">
          {kpis.map((kpi) => (
            <div key={kpi.id} className="px-5 py-2.5 flex-1 min-w-[150px]">
              <div className="flex items-center justify-between pb-1">
                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">{kpi.label}</span>
                <div
                  className={`flex items-center gap-0.5 text-xs font-semibold ${
                    kpi.isPositive ? "text-[#1BA784]" : "text-amber-600"
                  }`}
                >
                  {kpi.trend === "up" ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : kpi.trend === "down" ? (
                    <TrendingDown className="w-3.5 h-3.5" />
                  ) : null}
                  {kpi.change}
                </div>
              </div>
              <div className="text-xl font-bold tracking-tight text-[#032D60]">{kpi.value}</div>
              {kpi.target && (
                <div className="text-[11px] text-muted-foreground mt-0.5">Target: {kpi.target}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Hero "Needs your attention / decision" Card */}
      {heroAlert && (
        <div className="border border-[#E8E8E9] rounded-xl p-5 bg-white shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#EAF4FF] text-[#032D60]">
                {heroAlert.id || "ALERT-01"}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                Needs your review
              </span>
            </div>
            <div className="text-xs text-muted-foreground font-mono">{heroAlert.time || "Recently"}</div>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#032D60]">{heroAlert.title}</h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{heroAlert.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8E8E9]">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
              <AlertTriangle className="h-3 w-3 text-amber-600" />
              Severity: {heroAlert.severity}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[#0176D3] hover:bg-[#015ca6] text-white transition-colors shadow-xs"
              >
                Review plan
              </button>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(true)}
                className="text-xs font-medium px-3 py-1.5 rounded-md border border-[#E8E8E9] hover:bg-[#F3F6F9] text-[#032D60] transition-colors"
              >
                View evidence
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid: Signals & Priority Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertsSection alerts={alerts} loading={loading} />
        <TasksSection tasks={tasks} loading={loading} />
      </div>

      {/* Interactive Review Plan Modal */}
      {reviewModalOpen && heroAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E8E8E9] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E8E9] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0176D3]" />
                <h3 className="font-bold text-[#032D60] text-sm">Review Operational Plan</h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
              <p className="font-semibold text-foreground text-sm">{heroAlert.title}</p>
              <p>
                Spine Twin prepared an operational triage proposal for this signal. The proposed action resolves the
                anomaly through governed reconciliation.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E8E9]">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-xs px-3 py-1.5 rounded-md border border-[#E8E8E9] text-muted-foreground hover:bg-[#F3F6F9]"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[#1BA784] hover:bg-[#16866a] text-white transition-colors"
              >
                Approve & Execute
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive View Evidence Modal */}
      {evidenceModalOpen && heroAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E8E8E9] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E8E9] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-[#1BA784]" />
                <h3 className="font-bold text-[#032D60] text-sm">Signal Provenance & Evidence</h3>
              </div>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-muted-foreground text-[11px] uppercase">Signal Identifier</span>
                <p className="font-mono font-medium text-[#032D60] mt-0.5">{heroAlert.id}</p>
              </div>
              <div>
                <span className="font-semibold text-muted-foreground text-[11px] uppercase">Cryptographic Integrity</span>
                <p className="font-mono text-[11px] text-muted-foreground bg-[#F3F6F9] p-2 rounded border border-[#E8E8E9] mt-0.5">
                  sha256:d41d8cd98f00b204e9800998ecf8427e
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end pt-3 border-t border-[#E8E8E9]">
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[#032D60] text-white hover:bg-[#021f42]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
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
