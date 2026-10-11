"use client";

/**
 * Home — Business Context overview (ADR-2026-09-24-01).
 *
 * The first surface a user sees. Expresses the canonical hierarchy:
 *   WHAT MATTERS  → Goals / KPIs / Priorities
 *   WHY IT MATTERS → KPI targets / business impact
 *   CURRENT STATE  → Canonical business state
 *   ATTENTION      → Signals / risks / deviations
 *   WORK           → Active Work items
 *
 * Twin is contextual — appears where needed in Work, not as a separate area.
 *
 * Data: the authorized Business Context projection
 * (/api/spine/business-context → canonical Neon kpi/signal/work readers
 * + edge goals/evidence)
 * and the real Twin ask seam (/api/twin). When nothing has been reported
 * the view renders honest empty states — it never fabricates goals,
 * signals, work, or Twin responses.
 */

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Target,
  TrendingUp,
  Activity,
  AlertTriangle,
  FileText,
  Clock,
  ArrowRight,
  Bot,
  Send,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDepartment } from "@/components/providers/department-provider";
import {
  DashboardSnapshotProvider,
  projectionScopeForSlug,
} from "@/components/workbench/dashboards";
import type { HomeBusinessContextInitial } from "@/lib/server/load-home-business-context";
import type { BusinessContextPayload } from "@/lib/spine/fetch-business-context";
import { useAssembledRoute, readAssembledRows, assembledRouteDenied } from "@/lib/workbench/use-assembled-route";

const DomainDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.DomainDashboard }))
);
const FounderDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.FounderDashboard }))
);
const SalesDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.SalesDashboard }))
);
const CSDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.CSDashboard }))
);
const MarketingDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.MarketingDashboard }))
);
const FinanceDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.FinanceDashboard }))
);
const OperationsDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.OperationsDashboard }))
);
const ProductDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.ProductDashboard }))
);
const EngineeringDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.EngineeringDashboard }))
);
const AdminDashboard = dynamic(() =>
  import("@/components/workbench/dashboards").then((m) => ({ default: m.AdminDashboard }))
);

// ── Spine entity → view-model mapping ──────────────────────────────────────

interface Goal {
  id: string;
  name: string;
  priority: "critical" | "high" | "medium";
  kpi: string;
  target: string;
  current: string;
  trend: "up" | "down" | "flat";
}

interface Signal {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  linkedEntity: string;
  since: string;
}

interface WorkItem {
  id: string;
  title: string;
  status: "in_progress" | "attention_required" | "blocked" | "resolved";
  entity: string;
  due: string;
  hasProposal: boolean;
}

interface SpineItem {
  id: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
  updated_at?: string;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function num(v: unknown): string | undefined {
  return typeof v === "number" && Number.isFinite(v) ? String(v) : str(v);
}

function fmtSince(iso?: string): string {
  if (!iso) return "";
  const normalized = /[zZ]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : iso.replace(" ", "T") + "Z";
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return "";
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  if (hours < 48) return "Yesterday";
  return `${Math.floor(hours / 24)} days ago`;
}

function fmtDue(iso?: string): string {
  if (!iso) return "—";
  const normalized = /[zZ]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : iso.replace(" ", "T") + "Z";
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return "—";
  const now = Date.now();
  const diffDays = Math.round((d.getTime() - now) / 86400000);
  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === -1) return "Yesterday";
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays < 14) return `In ${diffDays} days`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function mapGoal(item: SpineItem): Goal {
  const d = item.data ?? {};
  const pri = (str(d.priority) ?? str(d.severity) ?? "").toLowerCase();
  const trend = (str(d.trend) ?? str(d.direction) ?? "").toLowerCase();
  return {
    id: item.id,
    name: str(item.name) ?? "Goal",
    priority: pri === "critical" ? "critical" : pri === "medium" ? "medium" : "high",
    kpi: str(d.kpi) ?? str(d.kpi_name) ?? "KPI",
    target: num(d.target) ?? num(d.target_value) ?? "—",
    current: num(d.current) ?? num(d.current_value) ?? num(d.value) ?? "—",
    trend: trend.startsWith("up") ? "up" : trend.startsWith("down") ? "down" : "flat",
  };
}

function mapSignal(item: SpineItem): Signal {
  const d = item.data ?? {};
  // Canonical signal_records: severity is top-level (critical/high/…),
  // entity binding is entity_type + entity_id, timestamps are last_seen_at.
  const sev = (str(d.severity) ?? str(d.priority) ?? "").toLowerCase();
  const entity =
    str(d.entity_type) && str(d.entity_id)
      ? `${str(d.entity_type)} ${str(d.entity_id)}`
      : str(d.entity) ?? str(d.entity_name) ?? str(d.account) ?? "—";
  return {
    id: item.id,
    severity: sev === "critical" || sev === "high" ? "critical" : sev === "info" || sev === "low" ? "info" : "warning",
    title: str(item.name) ?? "Signal",
    description: str(d.description) ?? str(d.summary) ?? str(d.finding) ?? "",
    linkedEntity: entity,
    since: fmtSince(str(d.last_seen_at) ?? item.updated_at) || "recently",
  };
}

type LiveDataState = {
  goals: Goal[];
  signals: Signal[];
  work: WorkItem[];
  source: "spine" | "empty";
  connected: boolean;
  denied: boolean;
};

type RawContextState = {
  kpis: SpineItem[];
  signals: SpineItem[];
  work: SpineItem[];
  connected: boolean;
  domain?: string;
};

const EMPTY_LIVE: LiveDataState = {
  goals: [],
  signals: [],
  work: [],
  source: "empty",
  connected: false,
  denied: false,
};

function liveStateFromPayload(
  payload: BusinessContextPayload,
  domain?: string
): { liveData: LiveDataState; rawContext: RawContextState } {
  const bc = payload.businessContext;
  return {
    liveData: {
      goals: Array.isArray(bc?.goals) ? bc.goals.map(mapGoal) : [],
      signals: Array.isArray(bc?.signals) ? bc.signals.map(mapSignal) : [],
      work: Array.isArray(bc?.work) ? bc.work.map(mapWork) : [],
      source: payload.source === "spine" ? "spine" : "empty",
      connected: payload.degraded === false,
      denied: false,
    },
    rawContext: {
      kpis: Array.isArray(bc?.kpis) ? bc.kpis : [],
      signals: Array.isArray(bc?.signals) ? bc.signals : [],
      work: Array.isArray(bc?.work) ? bc.work : [],
      connected: payload.degraded === false,
      domain,
    },
  };
}

function bootFromInitial(initial?: HomeBusinessContextInitial): {
  loading: boolean;
  liveData: LiveDataState;
  rawContext: RawContextState;
} | null {
  if (!initial) return null;
  if (initial.denied) {
    return {
      loading: false,
      liveData: { ...EMPTY_LIVE, denied: true },
      rawContext: { kpis: [], signals: [], work: [], connected: false },
    };
  }
  const scope = projectionScopeForSlug(initial.slug);
  const domain = scope.kind === "domain" ? scope.domain : undefined;
  const mapped = liveStateFromPayload(initial.payload, domain);
  return { loading: false, ...mapped };
}

function mapWork(item: SpineItem): WorkItem {
  const d = item.data ?? {};
  // Canonical work_records: status in draft|ready|in_progress|waiting_*|
  // blocked (+terminal excluded upstream), due_at is the canonical deadline.
  const st = (str(d.status) ?? item.status ?? "").toLowerCase();
  const dueIso = str(d.due_at) ?? str(d.due_date) ?? str(d.dueDate);
  return {
    id: item.id,
    title: str(item.name) ?? "Work",
    status: /blocked|failed/.test(st)
      ? "blocked"
      : /review|attention|approval|waiting/.test(st)
        ? "attention_required"
        : /done|closed|resolved|complete|verified|cancelled/.test(st)
          ? "resolved"
          : "in_progress",
    entity: str(d.entity_id) ?? str(d.entity) ?? str(d.account) ?? str(d.entity_name) ?? "—",
    due: dueIso ? fmtDue(dueIso) : str(d.due) ?? "—",
    hasProposal: Boolean(d.next_action) || Boolean(d.proposed_action) || Boolean(d.has_proposal),
  };
}

const SEVERITY_META: Record<string, { color: string; icon: typeof AlertTriangle }> = {
  critical: { color: "text-red-600 bg-red-500/10 border-red-500/20", icon: AlertTriangle },
  warning: { color: "text-amber-600 bg-amber-500/10 border-amber-500/20", icon: AlertTriangle },
  info: { color: "text-blue-600 bg-blue-500/10 border-blue-500/20", icon: Activity },
};

const WORK_STATUS_META: Record<string, { label: string; color: string }> = {
  in_progress: { label: "In Progress", color: "text-blue-600 bg-blue-500/10" },
  attention_required: { label: "Attention", color: "text-amber-600 bg-amber-500/10" },
  blocked: { label: "Blocked", color: "text-red-600 bg-red-500/10" },
  resolved: { label: "Resolved", color: "text-emerald-600 bg-emerald-500/10" },
};

// ── Section component ──────────────────────────────────────────────────────

function Section({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </h2>
      </div>
      <div className="pl-6">{children}</div>
    </section>
  );
}

// ── Home view ──────────────────────────────────────────────────────────────

export function HomeIAView({ initial }: { initial?: HomeBusinessContextInitial } = {}) {
  const boot = bootFromInitial(initial);
  const { department, profile, profileState } = useDepartment();
  const clientSlug = department?.slug || profile?.projectionId;
  const resolvedSlug =
    clientSlug ?? (profileState === "loading" ? initial?.slug : undefined) ?? initial?.slug;

  // Projection scope resolves server-side vocabulary only; an
  // unrecognized slug fails closed rather than widening to the
  // tenant-wide executive projection.
  const scope = resolvedSlug ? projectionScopeForSlug(resolvedSlug) : { kind: "unknown" as const };
  const domain = scope.kind === "domain" ? scope.domain : undefined;

  // Client assembler overlays only slices it actually produced. When the
  // server already handed Business Context, do not fire a second read —
  // home's day-1 catalog is work-only and a 404 must not blank the page.
  const { data, loading: routeLoading, error } = useAssembledRoute(
    {
      route: "home",
      hydration: "operational",
    },
    !boot
  );

  const loading = (routeLoading && !boot) || (profileState === "loading" && !clientSlug);

  const { liveData, rawContext } = useMemo<{
    liveData: LiveDataState;
    rawContext: RawContextState;
  }>(() => {
    if (loading && !data && boot) {
      return { liveData: boot.liveData, rawContext: boot.rawContext };
    }

    const denied = assembledRouteDenied(error, data);
    if (denied && !boot?.liveData.goals.length && !boot?.liveData.signals.length && !boot?.liveData.work.length) {
      return {
        liveData: { ...EMPTY_LIVE, denied: true },
        rawContext: { kpis: [], signals: [], work: [], connected: false, domain },
      };
    }

    // Fetch failed, or the route is not mounted (Next returns 404). Keep
    // the server payload. Do not treat degraded as a wipe of that payload.
    if ((error || !data) && boot) {
      return { liveData: boot.liveData, rawContext: boot.rawContext };
    }
    if (error || !data) {
      if (error) {
        return {
          liveData: { ...EMPTY_LIVE, connected: false, denied: false },
          rawContext: { kpis: [], signals: [], work: [], connected: false, domain },
        };
      }
      return {
        liveData: EMPTY_LIVE,
        rawContext: { kpis: [], signals: [], work: [], connected: false, domain },
      };
    }

    const goalsRead = readAssembledRows(data, "goals");
    const signalsRead = readAssembledRows(data, "signals");
    const workRead = readAssembledRows(data, "work");
    const kpisRead = readAssembledRows(data, "kpis");
    const anySlice = goalsRead.present || signalsRead.present || workRead.present || kpisRead.present;

    if (!anySlice) {
      if (boot) return { liveData: boot.liveData, rawContext: boot.rawContext };
      return {
        liveData: EMPTY_LIVE,
        rawContext: { kpis: [], signals: [], work: [], connected: false, domain },
      };
    }

    const baseGoals = goalsRead.present
      ? goalsRead.rows.map(mapGoal)
      : boot?.liveData.goals ?? [];
    const baseSignals = signalsRead.present
      ? signalsRead.rows.map(mapSignal)
      : boot?.liveData.signals ?? [];
    const baseWork = workRead.present
      ? workRead.rows.map(mapWork)
      : boot?.liveData.work ?? [];
    const connected =
      data.degraded === true
        ? false
        : data.degraded === false
          ? true
          : boot?.liveData.connected ?? false;

    const reported = baseGoals.length + baseSignals.length + baseWork.length;
    const source: LiveDataState["source"] =
      data.source === "spine" || (data.source !== "empty" && reported > 0)
        ? "spine"
        : reported > 0
          ? boot?.liveData.source ?? "spine"
          : "empty";

    return {
      liveData: {
        goals: baseGoals,
        signals: baseSignals,
        work: baseWork,
        source,
        connected,
        denied: false,
      },
      rawContext: {
        kpis: kpisRead.present ? kpisRead.rows : boot?.rawContext.kpis ?? [],
        signals: signalsRead.present ? signalsRead.rows : boot?.rawContext.signals ?? [],
        work: workRead.present ? workRead.rows : boot?.rawContext.work ?? [],
        connected,
        domain,
      },
    };
  }, [data, loading, error, boot, domain]);

  // Reset Twin conversation when projection changes
  const prevDomainRef = useRef<string | undefined>(domain);
  useEffect(() => {
    if (prevDomainRef.current !== domain) {
      twinAbort.current?.abort();
      twinAbort.current = null;
      setMessages([]);
      setIsProcessing(false);
      prevDomainRef.current = domain;
    }
  }, [domain]);

  const goals = liveData.goals;
  const signals = liveData.signals;
  const workItems = liveData.work;

  const [promptInput, setPromptInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string; timestamp: string }>
  >([]);
  // In-flight /api/twin request — aborted when the projection switches so
  // a prior-domain reply can never land in the new thread.
  const twinAbort = useRef<AbortController | null>(null);

  // Seed the Twin greeting from the real projection once it resolves.
  useEffect(() => {
    if (loading || messages.length) return;
    setMessages([
      {
        role: "assistant",
        content:
          liveData.source === "spine"
            ? `Business Context: ${goals.length} goal(s), ${signals.length} signal(s), ${workItems.length} active Work item(s) reported for this workspace. Ask me anything grounded in this context.`
            : "No business context has been reported for this workspace yet. Once goals, signals, or work are published to the Spine, I can answer against them.",
        timestamp: "Just now",
      },
    ]);
  }, [loading]);

  const handleSendPrompt = async () => {
    const userMsg = promptInput.trim();
    if (!userMsg || isProcessing) return;
    setMessages((prev) => [...prev, { role: "user", content: userMsg, timestamp: "Just now" }]);
    setPromptInput("");
    setIsProcessing(true);
    const controller = new AbortController();
    twinAbort.current = controller;
    try {
      const res = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ask", prompt: userMsg }),
        signal: controller.signal,
      });
      const body = (await res.json().catch(() => null)) as { response?: string } | null;
      // Projection switched mid-flight — the domain effect aborted this
      // request; discard the reply rather than appending it to the new
      // domain's thread.
      if (controller.signal.aborted) return;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            res.ok && body?.response
              ? String(body.response)
              : "I couldn't reach the Twin reasoning surface — no grounded answer is available right now.",
          timestamp: "Just now",
        },
      ]);
    } catch {
      if (controller.signal.aborted) return;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "The Twin reasoning surface is unreachable — no grounded answer is available right now.",
          timestamp: "Just now",
        },
      ]);
    } finally {
      if (!controller.signal.aborted) setIsProcessing(false);
    }
  };

  const criticalSignals = signals.filter((s) => s.severity === "critical").length;
  const activeWork = workItems.filter((w) => w.status !== "resolved").length;

  // A failed canonical read must not render as confirmed-empty — outage,
  // "nothing reported", and tenant/role denial are three different claims.
  const sectionUnavailable = liveData.denied ? (
    <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
      Access denied — you are not permitted to read this Business Context.
    </p>
  ) : (
    <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
      Temporarily unavailable — the canonical read did not complete.
    </p>
  );

  const renderRoleDashboard = () => {
    // Dispatch on the resolved projection scope, not raw slugs — every
    // alias (ops, eng, growth, finops, success, hr, it, …) lands on its
    // canonical domain automatically; unknown slugs fail closed.
    const dashboard = (() => {
      if (scope.kind === "tenant") return <FounderDashboard />;
      if (scope.kind === "domain") {
        switch (scope.domain) {
        case "Sales":
          return <SalesDashboard />;
        case "CustomerSuccess":
          return <CSDashboard />;
        case "Marketing":
          return <MarketingDashboard />;
        case "Finance":
          return <FinanceDashboard />;
        case "Operations":
          return <OperationsDashboard />;
        case "Engineering":
          return <EngineeringDashboard />;
        case "Product":
          return <ProductDashboard />;
        case "Platform":
          return <AdminDashboard />;
        default:
          // Canonical domains without a bespoke dashboard (Support,
          // RevOps, People, Legal, …) render the shared Spine-backed
          // shell scoped to their domain — still fail-closed: the
          // domain filter is enforced server-side.
          return (
            <DomainDashboard
              title={`${department?.name ?? "Domain"} Operations`}
              subtitle="Domain KPIs, live signals, and priority work."
              domain={scope.domain}
            />
          );
        }
      }
      // Unknown projection slug — fail closed, never widen to the
      // tenant-wide executive projection.
      return (
        <div className="rounded-lg border border-dashed border-border/60 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            This work projection is not available for your access scope.
          </p>
        </div>
      );
    })();
    return (
      <DashboardSnapshotProvider
        value={{
          kpis: rawContext.kpis,
          signals: rawContext.signals,
          work: rawContext.work,
          connected: rawContext.connected,
          loading,
          domain,
        }}
      >
        {dashboard}
      </DashboardSnapshotProvider>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-background overflow-hidden">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {department?.name ?? "Executive"} — Business Context
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {loading
              ? "Loading Business Context…"
              : liveData.denied
                ? "Access denied — you are not permitted to read this Business Context."
                : liveData.source === "spine"
                  ? `${goals.length} goals · ${criticalSignals} critical signals · ${activeWork} active Work`
                  : liveData.connected
                    ? "No Business Context reported yet"
                    : "Spine read unavailable"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                liveData.denied
                  ? "bg-red-500"
                  : liveData.connected
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-muted-foreground"
              )}
            />
            {liveData.denied ? "Access denied" : liveData.connected ? "Spine connected" : "Spine unavailable"}
          </span>
        </div>
      </header>

      {/* Main body */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Role-specific dashboard (preserved) */}
          {renderRoleDashboard()}

          {/* WHAT MATTERS — Goals / KPIs / Priorities */}
          <Section icon={Target} label="What matters">
            {loading ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-28 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : !liveData.connected ? (
              sectionUnavailable
            ) : goals.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                No goals have been reported to the Spine for this workspace.
              </p>
            ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-lg border bg-card p-4 space-y-2 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">{goal.name}</p>
                    <span
                      className={cn(
                        "text-[10px] font-medium rounded-full px-2 py-0.5 border",
                        goal.priority === "critical"
                          ? "bg-red-500/10 text-red-600 border-red-500/20"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                      )}
                    >
                      {goal.priority}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{goal.kpi}</p>
                      <p className="text-lg font-bold text-foreground">{goal.current}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Target</p>
                      <p className="text-sm font-medium text-muted-foreground">{goal.target}</p>
                    </div>
                    <TrendingUp
                      className={cn(
                        "h-4 w-4 ml-2",
                        goal.trend === "up"
                          ? "text-emerald-500"
                          : goal.trend === "down"
                            ? "text-red-500 rotate-180"
                            : "text-muted-foreground"
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
            )}
          </Section>

          {/* ATTENTION — Signals / Risks / Deviations */}
          <Section icon={AlertTriangle} label="Attention">
            {loading ? (
              <div className="space-y-2">
                {[0, 1].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : !liveData.connected ? (
              sectionUnavailable
            ) : signals.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                No signals are pending — nothing needs attention.
              </p>
            ) : (
            <div className="space-y-2">
              {signals.map((signal) => {
                const meta = SEVERITY_META[signal.severity];
                const SignalIcon = meta.icon;
                return (
                  <div
                    key={signal.id}
                    className="flex items-start gap-3 rounded-lg border bg-card p-3 hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    <div className="mt-0.5">
                      <SignalIcon className={cn("h-4 w-4", meta.color.split(" ")[0])} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{signal.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{signal.description}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] text-muted-foreground">
                          {signal.linkedEntity}
                        </span>
                        <span className="text-[10px] text-muted-foreground">·</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {signal.since}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                  </div>
                );
              })}
            </div>
            )}
          </Section>

          {/* WORK — Active Work items */}
          <Section icon={FileText} label="Work">
            {loading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : !liveData.connected ? (
              sectionUnavailable
            ) : workItems.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                No active work has been reported.
              </p>
            ) : (
            <div className="space-y-2">
              {workItems.map((item) => {
                const statusMeta = WORK_STATUS_META[item.status];
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg border bg-card p-3 hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    <div className="mt-0.5">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span
                          className={cn(
                            "text-[10px] font-medium rounded-full px-2 py-0.5",
                            statusMeta.color
                          )}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{item.entity}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {item.due}
                        </span>
                        {item.hasProposal && (
                          <span className="text-[10px] text-primary flex items-center gap-1">
                            <Bot className="h-2.5 w-2.5" />
                            Twin proposal
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                  </div>
                );
              })}
            </div>
            )}
          </Section>
        </div>

        {/* Contextual Twin panel */}
        <aside className="w-96 border-l bg-card flex flex-col shrink-0">
          <div className="p-4 border-b flex items-center gap-2 bg-muted/20">
            <Bot className="h-4 w-4 text-primary" />
            <span className="font-semibold text-sm">Twin</span>
            <span className="text-[10px] text-muted-foreground ml-auto">Contextual</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-3 rounded-lg leading-relaxed",
                  msg.role === "assistant"
                    ? "bg-muted/60 text-foreground border"
                    : "bg-primary text-primary-foreground ml-4"
                )}
              >
                <p>{msg.content}</p>
                <span
                  className={cn(
                    "text-[9px] block mt-1",
                    msg.role === "assistant"
                      ? "text-muted-foreground"
                      : "text-primary-foreground/70"
                  )}
                >
                  {msg.timestamp}
                </span>
              </div>
            ))}
            {isProcessing && (
              <div className="p-3 rounded-lg bg-muted/40 border text-muted-foreground flex items-center gap-2">
                <RefreshCw className="h-3 w-3 animate-spin text-primary" />
                <span>Assembling context…</span>
              </div>
            )}
          </div>

          <div className="p-3 border-t bg-card">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendPrompt()}
                placeholder="Ask about your Business Context…"
                className="flex-1 bg-muted/50 border rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={handleSendPrompt}
                className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
