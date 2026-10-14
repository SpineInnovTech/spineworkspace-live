"use client";

/**
 * My Work Canvas — the blueprint workbench surface around the resolved
 * projection view. Eyebrow + date, Personal/Team/Organization scope tabs,
 * KPI strip, and the six-card grid (Priority Work / Recent Activity /
 * Quick Actions / Key Context / Goals Progress / Spine Insights).
 *
 * Governed and real: every card renders only from the authorized canvas
 * payload (entities, timeline, signals, activeContext). Empty states are
 * honest — nothing is fabricated.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Activity, ArrowRight, BellRing, BriefcaseBusiness, CheckSquare2,
  Inbox, Layers3, ListTodo, Search, ShieldCheck, Sparkles, Target,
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
        "rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(10,37,64,0.04)]",
        className
      )}
    >
      <header className="mb-4 flex items-center gap-2">
        <Icon aria-hidden="true" className="size-4 text-primary" />
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </h2>
        {action && (
          <Link
            href={action.href}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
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

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function statusTone(status: string | undefined): string {
  const value = (status ?? "").toLowerCase();
  if (value.includes("risk") || value.includes("overdue") || value.includes("blocked")) return "text-destructive";
  if (value.includes("progress") || value.includes("active") || value.includes("open")) return "text-primary";
  return "text-muted-foreground";
}

export function MyWorkCanvas({ result }: { result: Ready }) {
  const payload = result.payload;
  const wb = payload.workbench;
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const allWorkItems = wb.entities["work"] ?? wb.entities["work_item"] ?? [];
  const workItems = allWorkItems.slice(0, 5);
  const goalEntities = (wb.entities["goal"] ?? []).slice(0, 4);
  const timeline = [...wb.timeline]
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, 5);
  const topSignals = [...wb.signals]
    .sort((a, b) => {
      const rank = { critical: 0, high: 1, medium: 2, low: 3 } as const;
      return rank[a.severity] - rank[b.severity];
    })
    .slice(0, 4);
  const kpis = result.activeContext?.businessContext?.kpis ?? [];
  const approvalsPending = wb.twinContext.recent_proposals.filter((p) => p.status === "pending").length;
  const businessContext = result.activeContext?.businessContext;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">My Work</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {wb.department === "personal" ? "Personal" : wb.department} workspace
          </h1>
          <p className="text-sm text-muted-foreground">{today}</p>
        </div>
      </div>

      <HostEstatePanel />

      {/* Scope tabs — rendered from server-resolved scopeAccess; unavailable
          scopes are disabled, never silently swapped. */}
      <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5" role="tablist" aria-label="Work scope">
        {SCOPE_TABS.map((tab) => {
          const active = (result.activeScope ?? "personal") === tab.id;
          const available =
            tab.id === "personal" ||
            (tab.id === "team" ? (result.scopeAvailable?.teamIds.length ?? 0) > 0 : result.scopeAvailable?.organization === true);
          if (!available) {
            return (
              <span
                key={tab.id}
                role="tab"
                aria-selected="false"
                aria-disabled="true"
                title={tab.id === "team" ? "No verified team membership for this scope" : "Organization visibility is not granted to this actor"}
                className="cursor-not-allowed rounded-md px-4 py-1.5 text-[13px] font-medium text-muted-foreground/50"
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
                "rounded-md px-4 py-1.5 text-[13px] font-medium",
                active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Approvals awaiting", value: approvalsPending, icon: ShieldCheck, href: "/workspace/approvals" },
          { label: "Open work", value: allWorkItems.length, icon: ListTodo, href: "/workspace/queue" },
          { label: "Signals", value: wb.signals.length, icon: BellRing, href: "/workspace/inbox" },
          { label: "Entities in canvas", value: Object.values(wb.entities).reduce((n, arr) => n + arr.length, 0), icon: Layers3 },
        ].map((tile) => (
          <Link
            key={tile.label}
            href={tile.href ?? "#"}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(10,37,64,0.04)] transition-colors hover:border-primary/40"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <tile.icon aria-hidden="true" className="size-4 text-primary" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xl font-semibold leading-tight text-foreground">
                {tile.value}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{tile.label}</span>
            </span>
          </Link>
        ))}
      </div>

      {/* Grid row 1: Priority Work + Recent Activity + Quick Actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Priority Work" icon={ListTodo} action={{ label: "All work", href: "/workspace/queue" }}>
          {workItems.length === 0 ? (
            <Empty>No governed work items in this canvas yet.</Empty>
          ) : (
            <ul className="space-y-2.5">
              {workItems.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <BriefcaseBusiness aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                    <p className={cn("text-xs", statusTone(item.status))}>{item.status ?? "open"}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent Activity" icon={Activity} action={{ label: "Feed", href: "/workspace/communications/activity" }}>
          {timeline.length === 0 ? (
            <Empty>No recorded activity on this canvas yet.</Empty>
          ) : (
            <ul className="space-y-2.5">
              {timeline.map((event) => (
                <li key={event.id} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/60" />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-foreground">{event.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(event.timestamp))}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick Actions" icon={Sparkles}>
          <ul className="space-y-2">
            {[
              { label: "Create a work item", href: "/workspace/queue", icon: CheckSquare2 },
              { label: "Review approvals", href: "/workspace/approvals", icon: ShieldCheck },
              { label: "Search the workspace", href: "/workspace/home", icon: Search },
              { label: "Open inbox", href: "/workspace/inbox", icon: Inbox },
            ].map((action) => (
              <li key={action.label}>
                <Link
                  href={action.href}
                  className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border hover:bg-muted/50"
                >
                  <action.icon aria-hidden="true" className="size-4 text-primary" />
                  {action.label}
                  <ArrowRight aria-hidden="true" className="ml-auto size-3.5 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Grid row 2: Key Context + Goals Progress + Spine Insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Key Context" icon={Layers3}>
          {businessContext?.objectiveLabel || businessContext?.goalLabel ? (
            <div className="space-y-2.5">
              {businessContext.objectiveLabel && (
                <p className="text-sm text-foreground">
                  <span className="text-xs font-medium text-muted-foreground">Objective — </span>
                  {businessContext.objectiveLabel}
                </p>
              )}
              {businessContext.goalLabel && (
                <p className="text-sm text-foreground">
                  <span className="text-xs font-medium text-muted-foreground">Goal — </span>
                  {businessContext.goalLabel}
                </p>
              )}
              {typeof businessContext.priorityRank === "number" && (
                <p className="text-xs text-muted-foreground">Priority rank {businessContext.priorityRank}</p>
              )}
            </div>
          ) : (
            <Empty>No active business context selected for this view.</Empty>
          )}
        </Card>

        <Card title="Goals Progress" icon={Target} action={{ label: "Goals", href: "/workspace/home" }}>
          {goalEntities.length === 0 ? (
            <Empty>No governed goals in this canvas yet.</Empty>
          ) : (
            <ul className="space-y-3">
              {goalEntities.map((goal) => {
                const progress = typeof goal.metadata?.["progress"] === "number" ? goal.metadata["progress"] as number : null;
                return (
                  <li key={goal.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium text-foreground">{goal.name}</p>
                      {progress !== null && <p className="text-xs text-muted-foreground">{Math.round(progress * 100)}%</p>}
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${progress !== null ? Math.round(progress * 100) : 4}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Spine Insights" icon={Sparkles} action={{ label: "Inbox", href: "/workspace/inbox" }}>
          {topSignals.length === 0 ? (
            <Empty>No signals on this canvas. The Spine is quiet.</Empty>
          ) : (
            <ul className="space-y-2.5">
              {topSignals.map((signal) => (
                <li key={signal.id} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1 size-2 shrink-0 rounded-full",
                      signal.severity === "critical" || signal.severity === "high" ? "bg-destructive" : "bg-primary/60"
                    )}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{signal.title}</p>
                    <p className="text-xs capitalize text-muted-foreground">{signal.severity} signal</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {kpis.length > 0 && (
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
              {kpis.length} KPI{kpis.length === 1 ? "" : "s"} in active context
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
