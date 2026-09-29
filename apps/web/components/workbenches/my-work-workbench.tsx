"use client";

// My Work Workbench — aggregates tasks, approvals, queue items, and deadlines
// from existing workbench components into a single personal work dashboard.
// This is the "single source of personal work truth" — everything assigned to
// the current user across all functions.
//
// Fixture data is clearly marked. No fabricated APIs.

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  Sparkles,
  Link2,
  Calendar,
  Shield,
} from "lucide-react";

type WorkKind = "task" | "approval" | "queue" | "deadline";
type WorkPriority = "critical" | "high" | "medium" | "low";
type WorkStatus = "todo" | "in_progress" | "review" | "blocked" | "waiting";

interface WorkItem {
  id: string;
  kind: WorkKind;
  title: string;
  description: string;
  priority: WorkPriority;
  status: WorkStatus;
  due: string;
  entity: string;
  entityType: string;
  linkedEntities: { id: string; name: string; type: string }[];
}

// FIXTURE DATA — represents what the Spine would return for the current user's
// aggregated work. Not connected to a live API.
const WORK_ITEMS: WorkItem[] = [
  {
    id: "TSK-001",
    kind: "task",
    title: "Escalate SLA clause to legal — Acme Corp renewal",
    description: "Sarah Kimura waiting on SLA sign-off before $480k renewal can move to signature.",
    priority: "critical",
    status: "in_progress",
    due: "Today",
    entity: "Acme Corp",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    ],
  },
  {
    id: "APR-003",
    kind: "approval",
    title: "Approve Tier 1 promotion — Meridian Financial",
    description: "Twin proposes promoting Meridian from Tier 2 to Tier 1 based on ARR trajectory.",
    priority: "high",
    status: "review",
    due: "2 hours",
    entity: "Meridian Financial",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
  },
  {
    id: "Q-005",
    kind: "queue",
    title: "CFO Business Case — Bravo Industries $180k",
    description: "Champion getting CFO pushback on ACV. Need financial justification doc.",
    priority: "high",
    status: "waiting",
    due: "Tomorrow",
    entity: "Bravo Industries",
    entityType: "Deal",
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
      { id: "ACC-212", name: "Bravo Industries", type: "Account" },
    ],
  },
  {
    id: "DLD-002",
    kind: "deadline",
    title: "Q3 pipeline review — board prep Friday",
    description: "$380k gap across 3 at-risk deals. Need exec alignment before Friday.",
    priority: "high",
    status: "todo",
    due: "Fri",
    entity: "Q3 Pipeline",
    entityType: "Report",
    linkedEntities: [{ id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" }],
  },
  {
    id: "TSK-007",
    kind: "task",
    title: "Send CTO status update — Vertex onboarding",
    description: "Week 3 SAML SSO blocker. CTO wants executive update by 5 PM today.",
    priority: "critical",
    status: "in_progress",
    due: "Today",
    entity: "Vertex Systems",
    entityType: "Account",
    linkedEntities: [{ id: "ACC-104", name: "Vertex Systems", type: "Account" }],
  },
  {
    id: "APR-004",
    kind: "approval",
    title: "Approve contract redlines — Pinnacle Group $240k",
    description: "Legal accepted standard terms. EU data residency and liability cap remain.",
    priority: "medium",
    status: "review",
    due: "Thu",
    entity: "Pinnacle Group",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
  },
  {
    id: "TSK-012",
    kind: "task",
    title: "Schedule health check — CloudMatrix Inc",
    description: "Usage down 34%, health score 51. Renewal in 47 days. CSM outreach needed.",
    priority: "high",
    status: "todo",
    due: "This week",
    entity: "CloudMatrix Inc",
    entityType: "Account",
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
  },
];

const KIND_META: Record<WorkKind, { icon: typeof Clock; label: string; color: string }> = {
  task: { icon: CheckCircle2, label: "Task", color: "text-blue-400" },
  approval: { icon: Shield, label: "Approval", color: "text-violet-400" },
  queue: { icon: ArrowRight, label: "Queue", color: "text-orange-400" },
  deadline: { icon: Calendar, label: "Deadline", color: "text-amber-400" },
};

const PRIORITY_META: Record<WorkPriority, { label: string; className: string }> = {
  critical: { label: "Critical", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { label: "High", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  medium: { label: "Medium", className: "bg-muted text-muted-foreground border-border" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const STATUS_META: Record<WorkStatus, { label: string; className: string }> = {
  todo: { label: "To do", className: "bg-muted text-muted-foreground" },
  in_progress: { label: "In progress", className: "bg-blue-500/15 text-blue-400" },
  review: { label: "In review", className: "bg-violet-500/15 text-violet-400" },
  blocked: { label: "Blocked", className: "bg-red-500/15 text-red-400" },
  waiting: { label: "Waiting", className: "bg-amber-500/15 text-amber-400" },
};

export function MyWorkWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | WorkKind>("all");

  // Live Work from Spine Tools
  const [liveWork, setLiveWork] = useState<WorkItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/spine/business-context")
      .then((r) => r.json())
      .then((data: {
        businessContext?: { work?: Array<{ id?: string; name?: string; status?: string; data?: Record<string, unknown> }> };
        source?: string;
      } | null) => {
        if (cancelled) return;
        const bc = data?.businessContext;
        if (bc?.work?.length && data?.source === "spine") {
          // Canonical work_records rows — mapped through the route's
          // {id, name, status, data} envelope (data carries work_type,
          // priority, due_at, objective, owner_id, …).
          setLiveWork(bc.work.map((w: { id?: string; name?: string; status?: string; data?: Record<string, unknown> }) => {
            const d = w.data ?? {};
            const wt = String(d.work_type ?? "");
            const st = String(d.status ?? w.status ?? "");
            const pr = String(d.priority ?? "medium");
            const dueIso = typeof d.due_at === "string" ? d.due_at : undefined;
            const dueDate = dueIso ? new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(dueIso) ? dueIso : dueIso.replace(" ", "T") + "Z") : null;
            return {
              id: w.id,
              kind: /approval|review/.test(wt) || st === "waiting_approval"
                ? "approval"
                : wt === "deadline" || /renewal|milestone/.test(wt)
                  ? "deadline"
                  : "task",
              title: w.name ?? "Work",
              description: d.objective ?? d.next_action ?? "",
              priority: pr === "urgent" ? "critical" : (["high", "medium", "low"].includes(pr) ? pr : "medium"),
              status: st === "in_progress" ? "in_progress"
                : st === "blocked" ? "blocked"
                : st.startsWith("waiting") ? "waiting"
                : "todo",
              due: dueDate && !Number.isNaN(dueDate.getTime())
                ? dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                : "—",
              entity: "",
              entityType: wt,
              linkedEntities: [],
            } as WorkItem;
          }));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const workItems = liveWork ?? WORK_ITEMS;

  const filtered = filter === "all" ? workItems : workItems.filter((i) => i.kind === filter);
  const criticalCount = workItems.filter((i) => i.priority === "critical").length;
  const approvalsCount = workItems.filter((i) => i.kind === "approval").length;

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: `All · ${workItems.length}` },
    { key: "task", label: "Tasks" },
    { key: "approval", label: `Approvals · ${approvalsCount}` },
    { key: "queue", label: "Queue" },
    { key: "deadline", label: "Deadlines" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["My Work"]}
      title="My Work"
      description="Everything assigned to you across all functions — the single source of personal work truth."
      entity="work_item"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["Today", "This week", "By project", "Waiting on others"]}
      selected={null}
    >
      <div className="space-y-4">
        {/* Summary strip */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <span className="text-sm font-medium">{criticalCount} critical</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <Shield className="h-4 w-4 text-violet-400" />
            <span className="text-sm font-medium">{approvalsCount} approvals pending</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{WORK_ITEMS.length} total items</span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === f.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
          <div className="ml-auto">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <Filter className="h-3.5 w-3.5" />
              Filter
            </Button>
          </div>
        </div>

        {/* Work items list */}
        <div className="space-y-2">
          {filtered.map((item) => {
            const kindMeta = KIND_META[item.kind];
            const KindIcon = kindMeta.icon;
            const priMeta = PRIORITY_META[item.priority];
            const stMeta = STATUS_META[item.status];
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors cursor-pointer"
              >
                <div className="mt-0.5 flex-shrink-0">
                  <KindIcon className={cn("h-4 w-4", kindMeta.color)} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <span className="flex-shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {item.due}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                    <Badge
                      variant="outline"
                      className={cn("px-1.5 py-0 text-[10px]", priMeta.className)}
                    >
                      {priMeta.label}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={cn("px-1.5 py-0 text-[10px]", stMeta.className)}
                    >
                      {stMeta.label}
                    </Badge>
                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                      {kindMeta.label}
                    </Badge>
                    {item.linkedEntities.slice(0, 2).map((ent) => (
                      <span
                        key={ent.id}
                        className="flex items-center gap-1 text-[10px] text-muted-foreground"
                      >
                        <Link2 className="h-2.5 w-2.5" />
                        {ent.name}
                      </span>
                    ))}
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/40" />
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <CheckCircle2 className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No items in this category</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
