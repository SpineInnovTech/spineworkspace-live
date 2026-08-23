"use client";

// Queue Workbench — dynamic execution queue from the Common sidebar.
// Priority engine, OODA, signals, deadlines, dependencies, AI prioritization, role context.
// Part of the Self-Organizing Workspace: queue surfaces the most impactful work next.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Archive,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  Link2,
  MoreHorizontal,
  Plus,
  Sparkles,
  Timer,
  User,
  X,
} from "lucide-react";

type QueuePriority = "critical" | "high" | "medium" | "low";
type QueueStatus = "blocked" | "in_progress" | "waiting" | "ready";

interface QueueItem {
  id: string;
  title: string;
  description: string;
  priority: QueuePriority;
  status: QueueStatus;
  owner: string;
  ownerInitials: string;
  entity: string;
  entityType: string;
  due: string;
  estimate: string;
  linkedEntities: { id: string; name: string; type: string }[];
  twinContext: {
    why: string;
    proposedAction: string;
    confidence: number;
  };
}

const QUEUE_ITEMS: QueueItem[] = [
  {
    id: "Q-001",
    title: "Escalate SLA clause to legal — Acme Corp renewal",
    description:
      "Sarah Kimura (VP Procurement) is waiting on SLA language sign-off before moving the $480k renewal to signature.",
    priority: "critical",
    status: "in_progress",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    entity: "DEA-882",
    entityType: "Deal",
    due: "Today · 5 PM",
    estimate: "30 min",
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Renewal $480k", type: "Deal" },
    ],
    twinContext: {
      why: "This is the only blocker for a $480k renewal signature. Sarah confirmed verbal commit on last call. Legal sign-off today unlocks close this week.",
      proposedAction: "Draft legal escalation email with SLA context and deal urgency",
      confidence: 96,
    },
  },
  {
    id: "Q-002",
    title: "Send CFO Business Case doc — Bravo Industries",
    description:
      "CFO is open to reviewing ROI analysis before agreeing to $180k ACV. AE Marcus needs this before his 2 PM call.",
    priority: "critical",
    status: "ready",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    entity: "DEA-771",
    entityType: "Deal",
    due: "Today · 1:30 PM",
    estimate: "45 min",
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
      { id: "ACC-212", name: "Bravo Industries", type: "Account" },
    ],
    twinContext: {
      why: "CFO agreed to review the Business Case in today's call. Delivering within the hour keeps deal momentum and avoids the pilot track. Window closes at 2 PM.",
      proposedAction:
        "Generate customized CFO Business Case doc using Bravo's industry and current tech stack",
      confidence: 88,
    },
  },
  {
    id: "Q-003",
    title: "Assign CSM to CloudMatrix — rescue playbook",
    description:
      "Usage dropped 34%, health score at 51/100. Renewal in 47 days at $210k. Pattern matches 3 recent churns.",
    priority: "high",
    status: "waiting",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    entity: "ACC-309",
    entityType: "Account",
    due: "Today",
    estimate: "15 min",
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
    twinContext: {
      why: "Churn risk is high and time-sensitive. 47 days to renewal and health score declining. Assigning a CSM today starts the rescue clock and may prevent a $210k loss.",
      proposedAction: "Assign Priya Nair as CSM + trigger CloudMatrix Rescue playbook",
      confidence: 83,
    },
  },
  {
    id: "Q-004",
    title: "Review Meridian Tier 1 promotion request",
    description:
      "Twin proposes promoting Meridian Financial from Tier 2 to Tier 1 support based on $320k ARR and expansion trajectory.",
    priority: "high",
    status: "ready",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    entity: "ACC-517",
    entityType: "Account",
    due: "This week",
    estimate: "20 min",
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
    twinContext: {
      why: "Tier 1 promotion increases retention probability by ~22% for accounts at this ARR tier. Meridian health is 87/100 — ideal candidate. Approval takes ~20 min.",
      proposedAction: "Approve Meridian Tier 1 promotion and notify CSM team",
      confidence: 85,
    },
  },
  {
    id: "Q-005",
    title: "Send EU residency statement to Delta Tech",
    description:
      "CTO Raj Mehta listed EU data residency confirmation as a procurement blocker for the $120k deal.",
    priority: "medium",
    status: "ready",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    entity: "DEA-771",
    entityType: "Deal",
    due: "Tomorrow",
    estimate: "10 min",
    linkedEntities: [
      { id: "ACC-190", name: "Delta Tech", type: "Account" },
      { id: "DEA-771", name: "New Business $120k", type: "Deal" },
    ],
    twinContext: {
      why: "EU residency statement is a standard doc. CTO specifically asked for it to unblock procurement sign-off. Quick win with low effort.",
      proposedAction: "Attach EU Data Residency Statement from Knowledge Base and send to Raj",
      confidence: 92,
    },
  },
  {
    id: "Q-006",
    title: "Schedule Q3 pipeline review meeting",
    description:
      "RevOps flagged a $380k gap in Q3 pipeline. Three deals need team attention before Friday board prep.",
    priority: "medium",
    status: "waiting",
    owner: "Jordan Lee",
    ownerInitials: "JL",
    entity: "RPT-221",
    entityType: "Report",
    due: "This week",
    estimate: "15 min",
    linkedEntities: [{ id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" }],
    twinContext: {
      why: "Board prep is Friday. $380k gap needs exec attention. Scheduling a 60-minute pipeline review now ensures the team has a plan before the presentation.",
      proposedAction:
        "Create calendar invite for Q3 pipeline review — Thu 10 AM, invite AEs and RevOps",
      confidence: 79,
    },
  },
  {
    id: "Q-007",
    title: "Countersign Pinnacle Group contract",
    description:
      "Pinnacle legal confirmed EU hosting and liability cap terms. Contract ready for countersignature. Target close: end of week.",
    priority: "low",
    status: "waiting",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    entity: "DEA-667",
    entityType: "Deal",
    due: "Thursday",
    estimate: "20 min",
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
    twinContext: {
      why: "Both open legal items are resolved. Countersigning now locks in a $240k deal. Linda Foster is expecting it by Thursday — any delay risks slipping the close.",
      proposedAction: "Route contract to DocuSign and notify Linda Foster",
      confidence: 97,
    },
  },
];

const PRIORITY_META: Record<QueuePriority, { label: string; className: string; dot: string }> = {
  critical: {
    label: "Critical",
    className: "bg-red-500/15 text-red-400 border-red-500/20",
    dot: "bg-red-400",
  },
  high: {
    label: "High",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    dot: "bg-amber-400",
  },
  medium: {
    label: "Medium",
    className: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    dot: "bg-blue-400",
  },
  low: {
    label: "Low",
    className: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
  },
};

const STATUS_META: Record<QueueStatus, { label: string; className: string }> = {
  blocked: { label: "Blocked", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  in_progress: { label: "In progress", className: "bg-primary/15 text-primary border-primary/20" },
  waiting: { label: "Waiting", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  ready: { label: "Ready", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
};

function QueueDetailPanel({ item, onClose }: { item: QueueItem; onClose: () => void }) {
  const [accepted, setAccepted] = useState(false);
  const priorityMeta = PRIORITY_META[item.priority];

  return (
    <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
      <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", priorityMeta.dot)} />
          <p className="text-sm font-semibold">{item.id}</p>
          <Badge
            variant="outline"
            className={cn("text-[10px]", STATUS_META[item.status].className)}
          >
            {STATUS_META[item.status].label}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <div>
          <h3 className="text-sm font-semibold leading-snug">{item.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Due</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <Clock className="h-3 w-3 text-muted-foreground" /> {item.due}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Estimate</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <Timer className="h-3 w-3 text-muted-foreground" /> {item.estimate}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Owner</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <User className="h-3 w-3 text-muted-foreground" /> {item.owner}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Priority</p>
            <Badge variant="outline" className={cn("mt-0.5 text-[10px]", priorityMeta.className)}>
              {priorityMeta.label}
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <p className="text-xs font-semibold text-primary">Twin reasoning</p>
            </div>
            <span className="text-[10px] text-primary/70">
              {item.twinContext.confidence}% confidence
            </span>
          </div>
          <p className="text-xs leading-relaxed text-foreground/85">{item.twinContext.why}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Proposed action
          </p>
          <p className="mt-1.5 text-sm font-medium">{item.twinContext.proposedAction}</p>
          <div className="mt-3 flex gap-2">
            {accepted ? (
              <div className="flex w-full items-center justify-center gap-1.5 rounded-md bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                <Check className="h-3.5 w-3.5" /> Accepted
              </div>
            ) : (
              <>
                <Button size="sm" className="flex-1 gap-1.5" onClick={() => setAccepted(true)}>
                  <Check className="h-3.5 w-3.5" /> Accept
                </Button>
                <Button size="sm" variant="outline">
                  Edit
                </Button>
                <Button size="sm" variant="ghost" className="text-muted-foreground">
                  Skip
                </Button>
              </>
            )}
          </div>
        </div>

        {item.linkedEntities.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Linked context
              </p>
              <div className="flex flex-col gap-1">
                {item.linkedEntities.map((e) => (
                  <button
                    key={e.id}
                    className="flex items-center gap-2 rounded-md border border-border bg-muted/20 px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Link2 className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate font-medium">{e.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {e.type}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

export function QueueWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(QUEUE_ITEMS[0].id);
  const selected = QUEUE_ITEMS.find((i) => i.id === selectedId) ?? null;
  const [items, setItems] = useState(QUEUE_ITEMS);

  const moveUp = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  };

  const moveDown = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === id);
      if (idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  };

  return (
    <ProjectionShell
      breadcrumb={["My Work", "My Queue"]}
      title="My Queue"
      description="Prioritized work items awaiting your attention, sequenced by Twin based on urgency, impact, and context."
      entity="work_item"
      projection="board"
      projectionSwitcher={["board", "table"]}
      activeProjection="board"
      savedViews={["All", "Critical & High", "Ready", "Waiting"]}
      selected={
        selected
          ? {
              id: selected.id,
              title: selected.title,
              type: selected.entityType,
              subtitle: `${PRIORITY_META[selected.priority].label} · ${selected.due}`,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Column header */}
          <div className="sticky top-0 z-10 grid grid-cols-[32px_1fr_120px_100px_100px_80px] gap-3 border-b border-border bg-card/80 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            <span />
            <span>Item</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due</span>
            <span>Est.</span>
          </div>

          {items.map((item, idx) => {
            const priorityMeta = PRIORITY_META[item.priority];
            const statusMeta = STATUS_META[item.status];
            const isSelected = selectedId === item.id;

            return (
              <div
                key={item.id}
                className={cn(
                  "group grid grid-cols-[32px_1fr_120px_100px_100px_80px] items-center gap-3 border-b border-border px-4 py-3 transition-colors",
                  isSelected ? "bg-accent" : "hover:bg-muted/40 cursor-pointer"
                )}
                onClick={() => setSelectedId(isSelected ? null : item.id)}
              >
                {/* Reorder + grip */}
                <div className="flex flex-col items-center gap-0.5 opacity-0 group-hover:opacity-100">
                  <button
                    className="rounded p-0.5 hover:bg-muted"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveUp(item.id);
                    }}
                    disabled={idx === 0}
                  >
                    <ChevronUp className="h-3 w-3 text-muted-foreground" />
                  </button>
                  <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
                  <button
                    className="rounded p-0.5 hover:bg-muted"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveDown(item.id);
                    }}
                    disabled={idx === items.length - 1}
                  >
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>

                {/* Title */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 flex-shrink-0 rounded-full", priorityMeta.dot)} />
                    <p className="truncate text-sm font-medium">{item.title}</p>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground pl-4">
                    {item.description}
                  </p>
                </div>

                <Badge variant="outline" className={cn("w-fit text-[10px]", statusMeta.className)}>
                  {statusMeta.label}
                </Badge>

                <Badge
                  variant="outline"
                  className={cn("w-fit text-[10px]", priorityMeta.className)}
                >
                  {priorityMeta.label}
                </Badge>

                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {item.due}
                </span>

                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Timer className="h-3 w-3" /> {item.estimate}
                </span>
              </div>
            );
          })}

          {/* Add item row */}
          <button className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:bg-muted/40">
            <Plus className="h-4 w-4" /> Add item
          </button>
        </div>

        {selected && <QueueDetailPanel item={selected} onClose={() => setSelectedId(null)} />}
      </div>
    </ProjectionShell>
  );
}
