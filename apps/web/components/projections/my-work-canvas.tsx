"use client";

/**
 * My Work canvas. Every count and row comes from the authorized projection.
 * An empty list stays empty.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  Lightbulb,
  Link2,
  Layers3,
  ListTodo,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import { cn } from "@/lib/utils";
import { HostEstatePanel } from "@/components/projections/host-estate-panel";

type Ready = Extract<ProjectionRouteResult, { status: "ready" }>;

const SCOPE_TABS = [
  { id: "personal", label: "Personal" },
  { id: "team", label: "Team" },
  { id: "organization", label: "Organization" },
] as const;

function Card({
  title,
  icon: Icon,
  action,
  children,
  className,
}: {
  title: string;
  icon: typeof Activity;
  action?: { label: string; href: string };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-[var(--iw-border)] bg-card p-5 shadow-xs dark:border-border",
        className
      )}
    >
      <header className="mb-4 flex items-center gap-2">
        <Icon aria-hidden="true" className="size-4 text-[var(--iw-primary)]" />
        <h2 className="text-sm font-semibold text-[var(--iw-text-primary)] dark:text-foreground">
          {title}
        </h2>
        {action && (
          <Link
            href={action.href}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[var(--iw-primary)] hover:underline"
          >
            {action.label}
            <ArrowRight aria-hidden="true" className="size-3" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

function Empty() {
  return <p className="text-xs text-slate-600 dark:text-slate-400">Nothing to show yet.</p>;
}

function formatWhen(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

function isUrgent(status: string | undefined): boolean {
  return /risk|overdue|blocked|urgent|critical/.test((status ?? "").toLowerCase());
}

function progressFraction(metadata: Record<string, unknown> | undefined): number | null {
  if (!metadata) return null;
  const raw = metadata.progress ?? metadata.progress_pct ?? metadata.percent;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    const fraction = raw > 1 ? raw / 100 : raw;
    return Math.max(0, Math.min(1, fraction));
  }
  const current = metadata.current ?? metadata.current_value ?? metadata.currentValue;
  const target = metadata.target ?? metadata.target_value ?? metadata.targetValue;
  if (typeof current === "number" && typeof target === "number" && target > 0) {
    return Math.max(0, Math.min(1, current / target));
  }
  return null;
}

export function MyWorkCanvas({ result }: { result: Ready }) {
  const payload = result.payload;
  const wb = payload.workbench;
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const allWorkItems = wb.entities["work"] ?? wb.entities["work_item"] ?? [];
  const workItems = allWorkItems.slice(0, 5);
  const goalEntities = (wb.entities["goal"] ?? []).slice(0, 4);
  const timeline = [...wb.timeline]
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, 5);
  const topSignals = [...wb.signals]
    .filter((signal) => !signal.acknowledged)
    .sort((a, b) => {
      const rank = { critical: 0, high: 1, medium: 2, low: 3 } as const;
      return rank[a.severity] - rank[b.severity];
    })
    .slice(0, 4);
  const businessContext = result.activeContext?.businessContext;
  const kpis = businessContext?.kpis ?? [];
  const approvalsPending = wb.twinContext.recent_proposals.filter((p) => p.status === "pending").length;
  const decisionCount = wb.entities["decision"]?.length ?? 0;
  const keyDecisions = decisionCount > 0 ? decisionCount : wb.governance.length;

  const contextRows: { id: string; title: string; detail: string }[] = [];
  if (businessContext?.objectiveLabel) {
    contextRows.push({
      id: businessContext.objectiveId ?? "objective",
      title: businessContext.objectiveLabel,
      detail: "Objective",
    });
  }
  if (businessContext?.goalLabel) {
    contextRows.push({
      id: businessContext.goalId ?? "goal",
      title: businessContext.goalLabel,
      detail: "Goal",
    });
  }
  for (const kpi of kpis) {
    const current = kpi.currentValue != null ? String(kpi.currentValue) : "";
    const target = kpi.targetValue != null ? `target ${kpi.targetValue}` : "";
    contextRows.push({
      id: `${kpi.dimension}:${kpi.label}`,
      title: kpi.label,
      detail: [current, kpi.unit, target].filter(Boolean).join(" ") || kpi.dimension,
    });
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6" data-testid="my-work-canvas">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-amber-500">
            <span className="text-lg">☀️</span>
            <h1 className="font-sans tabular-nums text-2xl font-bold tracking-tight text-[var(--iw-text-primary)] dark:text-foreground">
              My Work
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-muted-foreground">
            Your prioritized work, context, and next steps
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{today}</p>
          <div
            className="inline-flex rounded-lg border border-[var(--iw-border)] bg-muted/40 p-0.5 dark:border-border"
            role="tablist"
            aria-label="Work scope"
          >
            {SCOPE_TABS.map((tab) => {
              const active = (result.activeScope ?? "personal") === tab.id;
              const available =
                tab.id === "personal" ||
                (tab.id === "team"
                  ? (result.scopeAvailable?.teamIds.length ?? 0) > 0
                  : result.scopeAvailable?.organization === true);
              if (!available) {
                return (
                  <span
                    key={tab.id}
                    role="tab"
                    aria-selected="false"
                    aria-disabled="true"
                    className="cursor-not-allowed inline-flex min-h-10 items-center rounded-md px-3.5 py-2 text-xs font-medium text-muted-foreground/50"
                  >
                    {tab.label}
                  </span>
                );
              }
              const href =
                tab.id === "personal"
                  ? "/workspace/my-work"
                  : tab.id === "team"
                    ? `/workspace/my-work?scope=team&team=${result.scopeAvailable?.teamIds[0]}`
                    : "/workspace/my-work?scope=organization";
              return (
                <Link
                  key={tab.id}
                  href={href}
                  role="tab"
                  aria-selected={active}
                  className={cn(
                    "inline-flex min-h-10 items-center rounded-md px-3.5 py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[var(--iw-primary)] text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-foreground"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <Link
          href="/workspace/approvals"
          className="flex items-center gap-3.5 rounded-xl border border-[var(--iw-border)] bg-card p-4 shadow-xs transition-colors hover:border-[var(--iw-primary)]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <User className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-sans tabular-nums text-xl font-bold leading-tight text-[var(--iw-text-primary)] dark:text-foreground">
              {approvalsPending}
            </div>
            <p className="text-xs font-semibold text-foreground">Approvals</p>
            <p className="truncate text-xs text-slate-600 dark:text-slate-400">Pending proposals</p>
          </div>
        </Link>

        <Link
          href="/workspace/queue"
          className="flex items-center gap-3.5 rounded-xl border border-[var(--iw-border)] bg-card p-4 shadow-xs transition-colors hover:border-[var(--iw-primary)]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] dark:bg-primary/20 dark:text-primary">
            <FileText className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-sans tabular-nums text-xl font-bold leading-tight text-[var(--iw-text-primary)] dark:text-foreground">
              {allWorkItems.length}
            </div>
            <p className="text-xs font-semibold text-foreground">Work items</p>
            <p className="truncate text-xs text-slate-600 dark:text-slate-400">In this workspace</p>
          </div>
        </Link>

        <Link
          href="/workspace/work/founderops/dashboard"
          className="flex items-center gap-3.5 rounded-xl border border-[var(--iw-border)] bg-card p-4 shadow-xs transition-colors hover:border-[var(--iw-primary)]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <ShieldCheck className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-sans tabular-nums text-xl font-bold leading-tight text-[var(--iw-text-primary)] dark:text-foreground">
              {keyDecisions}
            </div>
            <p className="text-xs font-semibold text-foreground">Key decisions</p>
            <p className="truncate text-xs text-slate-600 dark:text-slate-400">
              {decisionCount > 0 ? "Reported decisions" : "Governance states"}
            </p>
          </div>
        </Link>

        <Link
          href="/workspace/inbox"
          className="flex items-center gap-3.5 rounded-xl border border-[var(--iw-border)] bg-card p-4 shadow-xs transition-colors hover:border-[var(--iw-primary)]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Lightbulb className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-sans tabular-nums text-xl font-bold leading-tight text-[var(--iw-text-primary)] dark:text-foreground">
              {wb.signals.length}
            </div>
            <p className="text-xs font-semibold text-foreground">Signals</p>
            <p className="truncate text-xs text-slate-600 dark:text-slate-400">Reported signals</p>
          </div>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Priority work" icon={ListTodo} action={{ label: "View all", href: "/workspace/queue" }}>
          {workItems.length === 0 ? (
            <Empty />
          ) : (
            <ul className="space-y-3">
              {workItems.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] dark:bg-primary/20 dark:text-primary">
                      <FileText className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--iw-text-primary)] dark:text-foreground">{item.name}</p>
                      <p className="truncate text-xs text-slate-600 dark:text-slate-400">{item.status ?? item.entity_type}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 font-medium",
                      isUrgent(item.status) ? "font-semibold text-red-600" : "text-slate-600 dark:text-slate-400"
                    )}
                  >
                    {formatWhen(item.updated_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>



        <Card title="Needs attention" icon={Sparkles} action={{ label: "View all", href: "/workspace/inbox" }}>
          {topSignals.length === 0 ? (
            <Empty />
          ) : (
            <ul className="space-y-3 text-sm">
              {topSignals.map((signal) => (
                <li key={signal.id} className="flex items-start gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-600">
                    <Lightbulb className="size-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{signal.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {[signal.severity, formatWhen(signal.created_at)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card
          title="Recent activity"
          icon={Activity}
          action={{ label: "View all", href: "/workspace/communications/activity" }}
        >
          {timeline.length === 0 ? (
            <Empty />
          ) : (
            <ul className="space-y-3">
              {timeline.map((event) => (
                <li key={event.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] dark:bg-primary/20 dark:text-primary">
                      <Activity className="size-3.5" />
                    </span>
                    <p className="truncate font-medium text-foreground">{event.title}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400">{formatWhen(event.timestamp)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Key Context" icon={Layers3} action={{ label: "View details", href: "/workspace/home" }}>
          {contextRows.length === 0 ? (
            <Empty />
          ) : (
            <ul className="space-y-3 text-sm">
              {contextRows.map((row) => (
                <li key={row.id} className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[var(--iw-primary-soft)] text-[var(--iw-primary)]">
                    <Calendar className="size-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{row.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{row.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Goals Progress" icon={Target} action={{ label: "View all", href: "/workspace/home" }}>
          {goalEntities.length === 0 ? (
            <Empty />
          ) : (
            <ul className="space-y-3">
              {goalEntities.map((goal) => {
                const fraction = progressFraction(goal.metadata);
                const pct = fraction == null ? null : Math.round(fraction * 100);
                return (
                  <li key={goal.id} className="text-xs">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-[var(--iw-text-primary)] dark:text-foreground">{goal.name}</span>
                      <span className="font-semibold text-slate-600 dark:text-slate-400">
                        {pct == null ? goal.status ?? "" : `${pct}%`}
                      </span>
                    </div>
                    {pct != null && (
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted">
                        <div className="h-full rounded-full bg-[var(--iw-primary)]" style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>


      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card title="Quick actions" icon={Sparkles}>
          <div className="space-y-2">
            <Link
              href="/workspace/workbench"
              className="flex items-center gap-2.5 rounded-lg border border-indigo-500/30 bg-indigo-50/60 px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-2xs transition-colors hover:bg-indigo-100/60 dark:border-indigo-500/30 dark:bg-indigo-950/40 dark:text-indigo-300"
            >
              <Sparkles className="size-3.5 text-indigo-600 dark:text-indigo-400" />
              Open Workbench
            </Link>
            <Link
              href="/workspace/twin"
              className="flex items-center gap-2.5 rounded-lg border border-[var(--iw-border)] bg-card px-3.5 py-2 text-xs font-medium text-[var(--iw-text-primary)] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Sparkles className="size-3.5 text-[var(--iw-primary)]" />
              Ask Spine Twin
            </Link>
            <Link
              href="/workspace/queue"
              className="flex items-center gap-2.5 rounded-lg bg-[var(--iw-primary)] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--iw-primary-hover)]"
            >
              <Plus className="size-4" />
              Open work queue
            </Link>
            <details className="group">
              <summary className="min-h-10 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-[var(--iw-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">More actions</summary>
              <div className="mt-2 space-y-2">
            <Link
              href="/workspace/home"
              className="flex items-center gap-2.5 rounded-lg border border-[var(--iw-border)] bg-card px-3.5 py-2 text-xs font-medium text-[var(--iw-text-primary)] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Search className="size-3.5 text-slate-600 dark:text-slate-400" />
              Search organization
            </Link>
            <Link
              href="/platform/ecosystem"
              className="flex items-center gap-2.5 rounded-lg border border-[var(--iw-border)] bg-card px-3.5 py-2 text-xs font-medium text-[var(--iw-text-primary)] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Compass className="size-3.5 text-slate-600 dark:text-slate-400" />
              Browse capabilities
            </Link>
            <Link
              href="/workspace/approvals"
              className="flex items-center gap-2.5 rounded-lg border border-[var(--iw-border)] bg-card px-3.5 py-2 text-xs font-medium text-[var(--iw-text-primary)] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <CheckCircle2 className="size-3.5 text-emerald-600" />
              Review approvals
            </Link>
            <Link
              href="/platform/ecosystem"
              className="flex items-center gap-2.5 rounded-lg border border-[var(--iw-border)] bg-card px-3.5 py-2 text-xs font-medium text-[var(--iw-text-primary)] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Link2 className="size-3.5 text-slate-600 dark:text-slate-400" />
              Connect to external tool
            </Link>
              </div>
            </details>
          </div>
        </Card>
        <div className="lg:col-span-2"><HostEstatePanel /></div>
      </div>
    </div>
  );
}
