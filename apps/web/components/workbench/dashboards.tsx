"use client";

import React, { useEffect, useState } from "react";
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

interface SpineEntity {
  id: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
  updated_at?: string;
}

interface SpineSignal {
  id: string;
  signal_type?: string;
  payload?: Record<string, unknown>;
  created_at?: string;
}

function relativeTime(iso?: string): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const mins = Math.max(0, Math.floor((Date.now() - then) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function str(v: unknown): string | undefined {
  if (typeof v === "string" && v) return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return undefined;
}

function mapKpi(e: SpineEntity): KpiMetric {
  const d = e.data ?? {};
  const rawTrend = str(d.trend)?.toLowerCase();
  const trend: KpiMetric["trend"] =
    rawTrend === "up" || rawTrend === "down" ? rawTrend : "neutral";
  const isPositive =
    typeof d.positive === "boolean"
      ? d.positive
      : trend !== "down";
  return {
    label: str(d.name) ?? e.name ?? str(d.kpi) ?? "KPI",
    value:
      str(d.value) ??
      str(d.current_value) ??
      str(d.latest_value) ??
      (e.status ? e.status.replace(/_/g, " ") : "—"),
    target: str(d.target),
    change: str(d.change) ?? str(d.delta) ?? "",
    trend,
    isPositive,
  };
}

function mapSignal(s: SpineSignal): AlertSignal {
  const p = s.payload ?? {};
  const rawSev = (str(p.severity) ?? str(p.priority) ?? "info").toLowerCase();
  return {
    id: s.id,
    title: str(p.title) ?? str(p.name) ?? s.signal_type ?? "Signal",
    description:
      str(p.description) ?? str(p.summary) ?? s.signal_type?.replace(/_/g, " ") ?? "",
    severity: rawSev === "urgent" || rawSev === "critical" || rawSev === "high"
      ? "urgent"
      : rawSev === "warning" || rawSev === "medium"
        ? "warning"
        : "info",
    time: relativeTime(s.created_at),
  };
}

function mapTask(e: SpineEntity): PriorityTask {
  const d = e.data ?? {};
  const rawStatus = (str(d.status) ?? e.status ?? "pending").toLowerCase();
  return {
    id: e.id,
    title: str(d.title) ?? e.name ?? "Work item",
    dueDate:
      str(d.due_date) ?? str(d.dueDate) ?? str(d.deadline) ?? relativeTime(e.updated_at),
    status:
      rawStatus === "in_progress" || rawStatus === "active" || rawStatus === "open"
        ? "in_progress"
        : rawStatus === "review" || rawStatus === "attention_required" || rawStatus === "blocked"
          ? "review"
          : "pending",
    assignedTo: str(d.assignee) ?? str(d.owner),
  };
}

/**
 * Authorized projection source for all role dashboards.
 * Reads /api/spine/business-context — never fabricates. When Spine is not
 * reporting, sections render honest empty states.
 */
function useContextDashboard() {
  const [state, setState] = useState<{
    kpis: KpiMetric[];
    alerts: AlertSignal[];
    tasks: PriorityTask[];
    connected: boolean;
    loading: boolean;
  }>({ kpis: [], alerts: [], tasks: [], connected: false, loading: true });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/spine/business-context", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const body = json as {
          businessContext?: {
            kpis?: SpineEntity[];
            signals?: SpineSignal[];
            work?: SpineEntity[];
          };
          source?: string;
        } | null;
        if (cancelled) return;
        const bc = body?.businessContext ?? {};
        const kpis = Array.isArray(bc.kpis) ? bc.kpis : [];
        const signals = Array.isArray(bc.signals) ? bc.signals : [];
        const work = Array.isArray(bc.work) ? bc.work : [];
        setState({
          kpis: kpis.map(mapKpi),
          alerts: signals.map(mapSignal),
          tasks: work.map(mapTask),
          connected:
            kpis.length + signals.length + work.length > 0 ||
            body?.source === "spine",
          loading: false,
        });
      })
      .catch(() => {
        if (!cancelled)
          setState({ kpis: [], alerts: [], tasks: [], connected: false, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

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
            {loading ? "Loading signals…" : "No signals reported."}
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
              <span className="text-[10px] text-muted-foreground flex-shrink-0">{alert.time}</span>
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
            Priority Operational Tasks
          </CardTitle>
          <Badge variant="outline" className="text-[11px]">
            {tasks.length} Queued
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {tasks.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            {loading ? "Loading work…" : "No active work reported."}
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

function DashboardShell({ title, subtitle }: { title: string; subtitle: string }) {
  const { kpis, alerts, tasks, connected, loading } = useContextDashboard();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        <Badge variant="outline" className="text-xs gap-1.5 py-1">
          <Database className="w-3.5 h-3.5 text-primary" />
          {loading ? "Spine: checking…" : connected ? "Spine: connected" : "Spine: not reporting"}
        </Badge>
      </div>

      {loading ? (
        <p className="text-xs text-muted-foreground py-6 text-center">Loading business context…</p>
      ) : kpis.length === 0 ? (
        <Card className="p-6 border-dashed">
          <p className="text-sm text-muted-foreground text-center">
            No KPIs reported yet — they appear here when Spine reports them.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {kpis.map((kpi) => (
            <MetricCard key={kpi.label} metric={kpi} />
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

// 1. Founder Dashboard (Strategic Command Center)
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
    />
  );
}

// 3. Customer Success Dashboard (Retention & Health)
export function CSDashboard() {
  return (
    <DashboardShell
      title="Customer Success & Retention Hub"
      subtitle="Portfolio health scores, renewal pipeline, and customer sentiment signals."
    />
  );
}

// 4. Marketing Dashboard (Demand & Reach)
export function MarketingDashboard() {
  return (
    <DashboardShell
      title="Marketing & Demand Generation"
      subtitle="Acquisition pipeline, CAC efficiency, content reach, and brand health."
    />
  );
}

// 5. Finance Dashboard (Cash & Margin)
export function FinanceDashboard() {
  return (
    <DashboardShell
      title="Financial Operations & Cash Flow"
      subtitle="Runway monitoring, billing operations, collections, and margin analysis."
    />
  );
}

// 6. Operations Dashboard (Process & Velocity)
export function OperationsDashboard() {
  return (
    <DashboardShell
      title="Business Operations Hub"
      subtitle="Cross-functional process velocity, throughput bottlenecks, and automation."
    />
  );
}

// 7. Product Dashboard (Strategy & Engagement)
export function ProductDashboard() {
  return (
    <DashboardShell
      title="Product Strategy & Engagement"
      subtitle="Feature telemetry, cohort retention, product roadmap, and customer feedback."
    />
  );
}

// 8. Engineering Dashboard (Health & Delivery)
export function EngineeringDashboard() {
  return (
    <DashboardShell
      title="Engineering Health & Delivery"
      subtitle="DORA metrics, system reliability, CI/CD pipeline, and technical debt index."
    />
  );
}

// 9. Admin Dashboard (Governance & Control)
export function AdminDashboard() {
  return (
    <DashboardShell
      title="Platform Administration & Governance"
      subtitle="Tenant provisioning, connected integrations, governance controls, and audit logs."
    />
  );
}
