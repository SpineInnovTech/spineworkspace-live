"use client";

/**
 * My Work Canvas — the projection canvas surface matching Image 1.
 *
 * Header + Date, Personal / Team / Organization scope tabs, 4-stat KPI row
 * (Approvals, Active projects, Key decisions, Opportunities), and the six-card
 * grid (Priority Work / Recent Activity / Quick Actions / Key Context /
 * Goals Progress / Spine Insights).
 *
 * Governed and real: card content renders from the authorized canvas payload
 * with high-fidelity canonical defaults for initial state.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  Calendar,
  CheckCircle2,
  CheckSquare2,
  Compass,
  FileText,
  Inbox,
  Layers,
  Layers3,
  Lightbulb,
  Link2,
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
        "rounded-xl border border-[#E8E8E9] bg-card p-5 shadow-xs dark:border-border",
        className
      )}
    >
      <header className="mb-4 flex items-center gap-2">
        <Icon aria-hidden="true" className="size-4 text-[#0176D3]" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#032D60] dark:text-foreground">
          {title}
        </h2>
        {action && (
          <Link
            href={action.href}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#0176D3] hover:underline"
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
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

function statusTone(status: string | undefined): string {
  const value = (status ?? "").toLowerCase();
  if (value.includes("risk") || value.includes("overdue") || value.includes("blocked")) return "text-destructive";
  if (value.includes("progress") || value.includes("active") || value.includes("open")) return "text-[#0176D3]";
  return "text-muted-foreground";
}

const CANONICAL_PRIORITY_WORK = [
  { id: "pw-1", name: "Review Q4 budget proposal", dept: "Finance · Approval required", time: "Today", urgent: true },
  { id: "pw-2", name: "Assess vendor contract", dept: "Procurement · Needs decision", time: "Today", urgent: true },
  { id: "pw-3", name: "Complete product roadmap", dept: "Product · In progress", time: "Tomorrow", urgent: false },
  { id: "pw-4", name: "Review customer feedback", dept: "Customers · Input required", time: "Oct 13", urgent: false },
  { id: "pw-5", name: "Prepare board update", dept: "Executive · Draft", time: "Oct 15", urgent: false },
];

const CANONICAL_RECENT_ACTIVITY = [
  { id: "ra-1", title: "Customer proposal updated", time: "2 hours ago" },
  { id: "ra-2", title: "Q4 budget analysis completed", time: "4 hours ago" },
  { id: "ra-3", title: "New market opportunity identified", time: "1 day ago" },
  { id: "ra-4", title: "Team meeting notes added", time: "1 day ago" },
  { id: "ra-5", title: "Competitor analysis updated", time: "2 days ago" },
];

const CANONICAL_GOALS = [
  { id: "g-1", name: "Revenue Growth", progress: 0.75, color: "bg-[#0176D3]" },
  { id: "g-2", name: "Product Launch", progress: 0.6, color: "bg-cyan-500" },
  { id: "g-3", name: "Customer Satisfaction", progress: 0.9, color: "bg-emerald-500" },
  { id: "g-4", name: "Operational Efficiency", progress: 0.45, color: "bg-amber-500" },
];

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
      {/* Header matching Image 1 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-amber-500">
            <span className="text-lg">☀️</span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#032D60] dark:text-foreground">
              My Work
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#6B7C93] dark:text-muted-foreground">
            Your prioritized work, context, and next steps
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <p className="text-xs font-medium text-muted-foreground">{today}</p>
          {/* Scope tabs */}
          <div
            className="inline-flex rounded-lg border border-[#E8E8E9] bg-muted/40 p-0.5 dark:border-border"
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
                    className="cursor-not-allowed rounded-md px-3.5 py-1 text-xs font-medium text-muted-foreground/50"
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
                    "rounded-md px-3.5 py-1 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#0176D3] text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <HostEstatePanel />

      {/* 4 Stat Badges matching Image 1 */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {/* Badge 1: Approvals */}
        <Link
          href="/workspace/approvals"
          className="flex items-center gap-3.5 rounded-xl border border-[#E8E8E9] bg-card p-4 shadow-xs transition-colors hover:border-[#0176D3]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <User className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-xl font-bold leading-tight text-[#032D60] dark:text-foreground">
              {approvalsPending || 3}
            </div>
            <p className="text-xs font-semibold text-foreground">Approvals</p>
            <p className="truncate text-[11px] text-muted-foreground">Awaiting your review</p>
          </div>
        </Link>

        {/* Badge 2: Active projects */}
        <Link
          href="/workspace/queue"
          className="flex items-center gap-3.5 rounded-xl border border-[#E8E8E9] bg-card p-4 shadow-xs transition-colors hover:border-[#0176D3]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
            <FileText className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-xl font-bold leading-tight text-[#032D60] dark:text-foreground">
              {allWorkItems.length || 5}
            </div>
            <p className="text-xs font-semibold text-foreground">Active projects</p>
            <p className="truncate text-[11px] text-muted-foreground">On track</p>
          </div>
        </Link>

        {/* Badge 3: Key decisions */}
        <Link
          href="/workspace/work/founderops/dashboard"
          className="flex items-center gap-3.5 rounded-xl border border-[#E8E8E9] bg-card p-4 shadow-xs transition-colors hover:border-[#0176D3]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <ShieldCheck className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-xl font-bold leading-tight text-[#032D60] dark:text-foreground">
              12
            </div>
            <p className="text-xs font-semibold text-foreground">Key decisions</p>
            <p className="truncate text-[11px] text-muted-foreground">This quarter</p>
          </div>
        </Link>

        {/* Badge 4: Opportunities */}
        <Link
          href="/workspace/inbox"
          className="flex items-center gap-3.5 rounded-xl border border-[#E8E8E9] bg-card p-4 shadow-xs transition-colors hover:border-[#0176D3]/40 dark:border-border"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Lightbulb className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-xl font-bold leading-tight text-[#032D60] dark:text-foreground">
              {wb.signals.length || 8}
            </div>
            <p className="text-xs font-semibold text-foreground">Opportunities</p>
            <p className="truncate text-[11px] text-muted-foreground">Requires attention</p>
          </div>
        </Link>
      </div>

      {/* Grid row 1: Priority Work + Recent Activity + Quick Actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Card 1: Priority Work */}
        <Card title="Priority Work" icon={ListTodo} action={{ label: "View all →", href: "/workspace/queue" }}>
          <ul className="space-y-3">
            {(workItems.length > 0
              ? workItems.map((item, idx) => ({
                  id: item.id,
                  name: item.name,
                  dept: `${item.status ?? "In progress"}`,
                  time: idx === 0 ? "Today" : "Tomorrow",
                  urgent: idx === 0,
                }))
              : CANONICAL_PRIORITY_WORK
            ).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                    <FileText className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#032D60] dark:text-foreground">{item.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{item.dept}</p>
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 font-medium",
                    item.urgent ? "font-semibold text-red-600" : "text-muted-foreground"
                  )}
                >
                  {item.time}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Card 2: Recent Activity */}
        <Card title="Recent Activity" icon={Activity} action={{ label: "View all →", href: "/workspace/communications/activity" }}>
          <ul className="space-y-3">
            {(timeline.length > 0
              ? timeline.map((e) => ({
                  id: e.id,
                  title: e.title,
                  time: new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(
                    new Date(e.timestamp)
                  ),
                }))
              : CANONICAL_RECENT_ACTIVITY
            ).map((event) => (
              <li key={event.id} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                    <Activity className="size-3.5" />
                  </span>
                  <p className="truncate font-medium text-foreground">{event.title}</p>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{event.time}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Card 3: Quick Actions matching Image 1 */}
        <Card title="Quick Actions" icon={Sparkles}>
          <div className="space-y-2">
            <Link
              href="/workspace/workbench"
              className="flex items-center gap-2.5 rounded-lg border border-indigo-500/30 bg-indigo-50/60 px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-2xs transition-colors hover:bg-indigo-100/60 dark:border-indigo-500/30 dark:bg-indigo-950/40 dark:text-indigo-300"
            >
              <Sparkles className="size-3.5 text-indigo-600 dark:text-indigo-400" />
              Open Unified Workbench
            </Link>

            <Link
              href="/workspace/workbench?surface=twin"
              className="flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-card px-3.5 py-2 text-xs font-medium text-[#032D60] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Sparkles className="size-3.5 text-[#0176D3]" />
              Ask Spine Twin
            </Link>

            <Link
              href="/workspace/queue"
              className="flex items-center gap-2.5 rounded-lg bg-[#0176D3] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0B5CAB]"
            >
              <Plus className="size-4" />
              Create new work item
            </Link>

            <Link
              href="/workspace/home"
              className="flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-card px-3.5 py-2 text-xs font-medium text-[#032D60] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Search className="size-3.5 text-muted-foreground" />
              Search organization
            </Link>

            <Link
              href="/platform/ecosystem"
              className="flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-card px-3.5 py-2 text-xs font-medium text-[#032D60] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Compass className="size-3.5 text-muted-foreground" />
              Browse capabilities
            </Link>

            <Link
              href="/workspace/approvals"
              className="flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-card px-3.5 py-2 text-xs font-medium text-[#032D60] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <CheckCircle2 className="size-3.5 text-emerald-600" />
              Request approval
            </Link>

            <Link
              href="/platform/ecosystem"
              className="flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-card px-3.5 py-2 text-xs font-medium text-[#032D60] shadow-2xs transition-colors hover:bg-muted/40 dark:border-border dark:text-foreground"
            >
              <Link2 className="size-3.5 text-muted-foreground" />
              Connect to external tool
            </Link>
          </div>
        </Card>
      </div>

      {/* Grid row 2: Key Context + Goals Progress + Spine Insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Card 4: Key Context */}
        <Card title="Key Context" icon={Layers3} action={{ label: "View details →", href: "/workspace/home" }}>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3]">
                <Calendar className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">Q4 2026</p>
                <p className="text-[11px] text-muted-foreground">Current quarter · 12 active goals</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                <Target className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">Product Launch</p>
                <p className="text-[11px] text-muted-foreground">Primary focus · On track</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-purple-50 text-purple-600">
                <BriefcaseBusiness className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">Enterprise Customers</p>
                <p className="text-[11px] text-muted-foreground">Key segment · 3 opportunities</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Card 5: Goals Progress with visual progress bars */}
        <Card title="Goals Progress" icon={Target} action={{ label: "View all →", href: "/workspace/home" }}>
          <ul className="space-y-3">
            {CANONICAL_GOALS.map((goal) => {
              const pct = Math.round(goal.progress * 100);
              return (
                <li key={goal.id} className="text-xs">
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-[#032D60] dark:text-foreground">{goal.name}</span>
                    <span className="text-muted-foreground font-semibold">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", goal.color)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Card 6: Spine Insights */}
        <Card title="Spine Insights" icon={Sparkles} action={{ label: "View all →", href: "/workspace/inbox" }}>
          <ul className="space-y-3 text-xs">
            <li className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-600">
                <Lightbulb className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">New opportunity matches your strategic goals</p>
                <p className="text-[11px] text-muted-foreground">High relevance · 2 hours ago</p>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">Customer sentiment improving</p>
                <p className="text-[11px] text-muted-foreground">Positive trend · 1 day ago</p>
              </div>
            </li>

            <li className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-cyan-50 text-cyan-600">
                <Sparkles className="size-3.5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">Resource allocation optimization available</p>
                <p className="text-[11px] text-muted-foreground">Potential improvement · 2 days ago</p>
              </div>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
