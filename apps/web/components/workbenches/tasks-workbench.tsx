"use client";

// Tasks Workbench — universal execution queue from the Common sidebar.
// Manual, AI-generated, workflow, connector, scheduled, recurring tasks with dependencies and SLA.
// Part of the Self-Organizing Workspace: tasks surface from Spine projections.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Circle,
  Filter,
  Flag,
  Link2,
  MoreHorizontal,
  Plus,
  Sparkles,
  User,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type TaskStatus = "todo" | "in_progress" | "review" | "blocked" | "done";
type TaskPriority = "critical" | "high" | "medium" | "low";

interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  owner: string;
  ownerInitials: string;
  due: string;
  entity: string;
  entityType: string;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  blockingTasks?: string[];
  twinContext: {
    situation: string;
    proposedAction: string;
    confidence: number;
    nextStep: string;
  };
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const TASKS: TaskItem[] = [
  {
    id: "TSK-001",
    title: "Escalate SLA clause to legal — Acme Corp renewal",
    description:
      "Sarah Kimura (VP Procurement) is waiting on SLA language sign-off before moving the $480k renewal to signature. Legal needs to review the custom indemnification clause.",
    status: "in_progress",
    priority: "critical",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    due: "Today",
    entity: "Acme Corp",
    entityType: "Account",
    tags: ["Renewal", "Legal"],
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
      { id: "CON-119", name: "Sarah Kimura", type: "Contact" },
    ],
    blockingTasks: ["TSK-003"],
    twinContext: {
      situation:
        "This task is the critical path blocker for the $480k Acme renewal. Sarah confirmed verbal commitment — only the SLA clause is holding up signature.",
      proposedAction: "Draft legal escalation email with SLA clause redline and deal urgency",
      confidence: 96,
      nextStep:
        "Forward SLA clause to legal@spineworkspace.com with deal context and request same-day turnaround.",
    },
  },
  {
    id: "TSK-002",
    title: "Prepare CFO Business Case doc — Bravo Industries",
    description:
      "CFO is pushing back on the $180k ACV. AE Marcus Webb needs a concise ROI justification before his 2 PM call today. Use the standard CFO template.",
    status: "todo",
    priority: "critical",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    due: "Today · 1:30 PM",
    entity: "Bravo Industries",
    entityType: "Deal",
    tags: ["Deal Risk", "CFO"],
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
      { id: "ACC-212", name: "Bravo Industries", type: "Account" },
    ],
    twinContext: {
      situation:
        "Deal at risk from CFO price objection. Discounting now would set a bad precedent. A strong ROI doc is the right move — Twin has the Bravo Industries data ready.",
      proposedAction:
        "Generate CFO Business Case using Bravo's usage data and comparable ROI benchmarks",
      confidence: 84,
      nextStep:
        "Open the CFO Business Case template, pre-fill Bravo's data (usage, team size, projected ROI), and share with Marcus before 1:30 PM.",
    },
  },
  {
    id: "TSK-003",
    title: "Send Q4 renewal pricing deck to Acme Corp",
    description:
      "Share the updated multi-year pricing structure with Sarah Kimura once the SLA clause is resolved. Blocked on TSK-001.",
    status: "blocked",
    priority: "high",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    due: "Tomorrow",
    entity: "Acme Corp",
    entityType: "Account",
    tags: ["Renewal", "Q4"],
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    ],
    blockingTasks: [],
    twinContext: {
      situation:
        "This task is blocked on TSK-001 (SLA clause). Once legal signs off, the pricing deck can go out immediately — it is already prepared.",
      proposedAction: "Review pricing deck for accuracy before sending",
      confidence: 71,
      nextStep: "Unblock by resolving TSK-001 first. Deck is ready at /docs/acme-q4-pricing.pdf.",
    },
  },
  {
    id: "TSK-004",
    title: "Assign CSM for CloudMatrix rescue playbook",
    description:
      "CloudMatrix usage dropped 34%. Renewal is in 47 days at $210k ARR. A dedicated CSM needs to own the rescue playbook and initiate outreach within 24 hours.",
    status: "todo",
    priority: "high",
    owner: "Jordan Lee",
    ownerInitials: "JL",
    due: "Today",
    entity: "CloudMatrix Inc",
    entityType: "Account",
    tags: ["Churn Risk", "CSM"],
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
    twinContext: {
      situation:
        "Critical churn signal. Usage down 34%, health score at 51/100. Pattern matches 3 of the last 5 churned accounts at this renewal stage.",
      proposedAction: "Assign Sofia Patel as dedicated CSM and trigger rescue playbook template",
      confidence: 88,
      nextStep:
        "Assign the CloudMatrix account to Sofia Patel in the account manager, then trigger the 'At-Risk Renewal' playbook from the playbook library.",
    },
  },
  {
    id: "TSK-005",
    title: "Countersign Pinnacle Group contract",
    description:
      "Pinnacle Group has sent final redlines. Two items remain: EU data residency confirmation (Section 8.3) and liability cap at 12 months (Section 12.1). Legal reviewed — both are acceptable.",
    status: "review",
    priority: "high",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    due: "This week",
    entity: "Pinnacle Group",
    entityType: "Deal",
    tags: ["Contract", "Legal"],
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
    twinContext: {
      situation:
        "Deal is at signature stage. Both legal items (EU hosting + liability cap) have been accepted internally. Just needs countersignature to close.",
      proposedAction: "Countersign and return redlined contract to Linda Foster by Thursday",
      confidence: 96,
      nextStep:
        "Retrieve the countersigned PDF from /legal/pinnacle-v3.pdf, sign, and email to lfoster@pinnaclegroup.com.",
    },
  },
  {
    id: "TSK-006",
    title: "Approve Meridian Financial Tier 1 promotion",
    description:
      "Twin has proposed promoting Meridian from Tier 2 to Tier 1 support based on $320k ARR and strong expansion trajectory. Requires your approval.",
    status: "review",
    priority: "medium",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    due: "This week",
    entity: "Meridian Financial",
    entityType: "Account",
    tags: ["Approval", "Tier Change"],
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
    twinContext: {
      situation:
        "Meridian is tracking toward $580k ARR. Tier 1 promotion increases retention probability by ~22% based on comparable accounts at this stage.",
      proposedAction: "Approve Tier 1 support promotion in the approvals queue",
      confidence: 85,
      nextStep: "Navigate to Approvals > APR-004 to approve the Meridian Tier 1 support promotion.",
    },
  },
  {
    id: "TSK-007",
    title: "Schedule Q3 pipeline review meeting",
    description:
      "RevOps flagged a $380k gap between current pipeline and Q3 target. Three deals at risk: Bravo ($180k), Delta Tech ($120k), Summit Group ($80k). Executive review needed before Friday.",
    status: "todo",
    priority: "medium",
    owner: "Jordan Lee",
    ownerInitials: "JL",
    due: "This week",
    entity: "Pipeline Health",
    entityType: "Report",
    tags: ["Pipeline", "Q3"],
    linkedEntities: [
      { id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" },
      { id: "DEA-771", name: "Bravo Industries", type: "Deal" },
    ],
    twinContext: {
      situation:
        "Q3 gap of $380k with 3 at-risk deals. Bravo is the most recoverable ($180k, CFO objection addressable). Delta needs champion re-mapping. Summit may need adjusted payment terms.",
      proposedAction:
        "Schedule 60-minute pipeline review with sales leads for Wed or Thu this week",
      confidence: 78,
      nextStep:
        "Send calendar invite to Marcus Webb, Jordan Lee, and Arun Rivera for Wed 3 PM — agenda template attached.",
    },
  },
  {
    id: "TSK-008",
    title: "Send CTO status update — Vertex Systems onboarding",
    description:
      "Vertex's SAML SSO onboarding is blocked in week 3. Their CTO has requested an executive status update. Engineering is working on the 403 error for their subdomain configuration.",
    status: "in_progress",
    priority: "high",
    owner: "Nirmal Prince",
    ownerInitials: "NP",
    due: "Today · 5 PM",
    entity: "Vertex Systems",
    entityType: "Account",
    tags: ["Onboarding", "Escalation"],
    linkedEntities: [
      { id: "ACC-104", name: "Vertex Systems", type: "Account" },
      { id: "CON-330", name: "Priya Nair (CSM)", type: "Contact" },
    ],
    twinContext: {
      situation:
        "At-risk onboarding. Week 3 blocker on SAML SSO is affecting Vertex's launch date. CTO is expecting an executive update — silence increases churn risk.",
      proposedAction: "Send CTO status email with engineering timeline and resolution commitment",
      confidence: 94,
      nextStep:
        "Use the Twin-drafted CTO update email (3-paragraph format: situation, what engineering is doing, and commitment to resolve by EOD tomorrow).",
    },
  },
  {
    id: "TSK-009",
    title: "Review Nexus Dynamics partnership intake",
    description:
      "CEO David Thornton sent a partnership inquiry. A formal partnership intake form was sent. Next step is to review the completed form and schedule an intro call with leadership.",
    status: "todo",
    priority: "low",
    owner: "Arun Rivera",
    ownerInitials: "AR",
    due: "Next week",
    entity: "Nexus Dynamics",
    entityType: "Account",
    tags: ["Partnership", "Executive"],
    linkedEntities: [
      { id: "ACC-288", name: "Nexus Dynamics", type: "Account" },
      { id: "CON-441", name: "David Thornton", type: "Contact" },
    ],
    twinContext: {
      situation:
        "Nexus Dynamics is a Series B company with 400+ employees — qualified partnership profile. David Thornton (CEO) is personally engaged, which signals high intent.",
      proposedAction: "Review partnership form and schedule intro call for next week",
      confidence: 68,
      nextStep:
        "Check the intake form response at /partnerships/nexus-intake.pdf and send calendar invite to David for a 30-min intro with leadership.",
    },
  },
];

// ─── Status & Priority Meta ───────────────────────────────────────────────────

const STATUS_META: Record<TaskStatus, { label: string; color: string; dot: string }> = {
  todo: { label: "To Do", color: "text-muted-foreground", dot: "bg-muted-foreground/40" },
  in_progress: { label: "In Progress", color: "text-blue-400", dot: "bg-blue-400" },
  review: { label: "Review", color: "text-amber-400", dot: "bg-amber-400" },
  blocked: { label: "Blocked", color: "text-red-400", dot: "bg-red-400" },
  done: { label: "Done", color: "text-emerald-400", dot: "bg-emerald-400" },
};

const PRIORITY_META: Record<TaskPriority, { label: string; className: string }> = {
  critical: { label: "Critical", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { label: "High", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  medium: { label: "Medium", className: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const STATUS_ORDER: TaskStatus[] = ["in_progress", "todo", "review", "blocked", "done"];
const BOARD_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "review", label: "Review" },
  { status: "blocked", label: "Blocked" },
  { status: "done", label: "Done" },
];

// ─── Task Row (Table view) ────────────────────────────────────────────────────

function TaskRow({
  task,
  selected,
  onSelect,
  onStatusChange,
}: {
  task: TaskItem;
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}) {
  const statusMeta = STATUS_META[task.status];
  const priorityMeta = PRIORITY_META[task.priority];

  return (
    <tr
      onClick={onSelect}
      className={cn(
        "group cursor-pointer border-b border-border transition-colors",
        selected ? "bg-accent" : "hover:bg-muted/40"
      )}
    >
      {/* Done toggle */}
      <td className="w-10 pl-4 pr-2 py-2.5">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onStatusChange(task.id, task.status === "done" ? "todo" : "done");
          }}
          className={cn(
            "flex h-4 w-4 items-center justify-center rounded border transition-colors",
            task.status === "done"
              ? "border-emerald-500 bg-emerald-500"
              : "border-muted-foreground/30 hover:border-primary"
          )}
        >
          {task.status === "done" && <Check className="h-2.5 w-2.5 text-white" />}
        </button>
      </td>

      {/* Title */}
      <td className="py-2.5 pr-4 min-w-0">
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-sm font-medium",
              task.status === "done" && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{task.entity}</p>
        </div>
      </td>

      {/* Status */}
      <td className="py-2.5 pr-4 w-32">
        <div className="flex items-center gap-1.5">
          <span className={cn("h-1.5 w-1.5 rounded-full flex-shrink-0", statusMeta.dot)} />
          <span className={cn("text-xs", statusMeta.color)}>{statusMeta.label}</span>
        </div>
      </td>

      {/* Priority */}
      <td className="py-2.5 pr-4 w-28">
        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", priorityMeta.className)}>
          {priorityMeta.label}
        </Badge>
      </td>

      {/* Owner */}
      <td className="py-2.5 pr-4 w-36">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
            {task.ownerInitials}
          </div>
          <span className="text-xs text-muted-foreground">{task.owner.split(" ")[0]}</span>
        </div>
      </td>

      {/* Due */}
      <td className="py-2.5 pr-4 w-28">
        <span
          className={cn(
            "text-xs",
            task.due === "Today" || task.due.includes("Today")
              ? "text-red-400 font-medium"
              : "text-muted-foreground"
          )}
        >
          {task.due}
        </span>
      </td>

      {/* Tags */}
      <td className="py-2.5 pr-4 w-40">
        <div className="flex items-center gap-1">
          {task.tags.slice(0, 1).map((tag) => (
            <Badge key={tag} variant="outline" className="px-1.5 py-0 text-[10px]">
              {tag}
            </Badge>
          ))}
          {task.tags.length > 1 && (
            <span className="text-[10px] text-muted-foreground">+{task.tags.length - 1}</span>
          )}
        </div>
      </td>

      {/* Actions */}
      <td className="py-2.5 pr-4 w-10">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </Button>
      </td>
    </tr>
  );
}

// ─── Board Card ───────────────────────────────────────────────────────────────

function BoardCard({
  task,
  selected,
  onSelect,
}: {
  task: TaskItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const priorityMeta = PRIORITY_META[task.priority];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "group w-full rounded-lg border border-border p-3 text-left transition-colors",
        selected ? "bg-accent border-primary/40" : "bg-card hover:bg-muted/50"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <Badge
          variant="outline"
          className={cn("flex-shrink-0 px-1.5 py-0 text-[10px]", priorityMeta.className)}
        >
          {priorityMeta.label}
        </Badge>
      </div>
      {task.blockingTasks && task.blockingTasks.length > 0 && (
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-red-400">
          <AlertCircle className="h-3 w-3" />
          Blocking {task.blockingTasks.length} task
        </div>
      )}
      <div className="mt-2 flex items-center gap-2">
        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-muted text-[9px] font-bold">
          {task.ownerInitials}
        </div>
        <span className="text-[10px] text-muted-foreground">{task.entity}</span>
        <div className="ml-auto flex-shrink-0">
          <span
            className={cn(
              "text-[10px]",
              task.due === "Today" || task.due.includes("Today")
                ? "text-red-400 font-medium"
                : "text-muted-foreground"
            )}
          >
            {task.due}
          </span>
        </div>
      </div>
    </button>
  );
}

// ─── Task Detail Panel ────────────────────────────────────────────────────────

function TaskDetailPanel({
  task,
  onClose,
  onStatusChange,
}: {
  task: TaskItem;
  onClose: () => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}) {
  const statusMeta = STATUS_META[task.status];
  const priorityMeta = PRIORITY_META[task.priority];

  const STATUS_CYCLE: TaskStatus[] = ["todo", "in_progress", "review", "done"];

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full flex-shrink-0", statusMeta.dot)} />
              <span className={cn("text-xs font-medium", statusMeta.color)}>
                {statusMeta.label}
              </span>
            </div>
            <Badge variant="outline" className={cn("text-[10px]", priorityMeta.className)}>
              <Flag className="mr-1 h-2.5 w-2.5" />
              {priorityMeta.label}
            </Badge>
          </div>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-foreground">
            {task.title}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {task.entity} · {task.entityType}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Action bar */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-1 border-b border-border px-4 py-2">
        {STATUS_CYCLE.map((s) => (
          <button
            key={s}
            onClick={() => onStatusChange(task.id, s)}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
              task.status === s
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_META[s].dot)} />
            {STATUS_META[s].label}
          </button>
        ))}
        <div className="ml-auto">
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto">
        {/* Twin Co-worker strip */}
        <div className="mx-4 mt-4 rounded-lg border border-primary/25 bg-primary/5 p-3">
          <div className="flex items-start gap-2">
            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-primary/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground">Twin</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {task.twinContext.situation}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                  <ArrowRight className="h-3 w-3" />
                  {task.twinContext.proposedAction}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {task.twinContext.confidence}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-4">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Description
          </p>
          <p className="text-sm leading-relaxed text-foreground/90">{task.description}</p>
        </div>

        {/* Next step */}
        <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-3">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Suggested next step
          </p>
          <p className="text-xs leading-relaxed text-foreground/80">{task.twinContext.nextStep}</p>
        </div>

        {/* Meta grid */}
        <div className="mx-4 mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Owner
            </p>
            <div className="flex items-center gap-1.5">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
                {task.ownerInitials}
              </div>
              <span className="text-sm">{task.owner}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Due
            </p>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <span
                className={cn(
                  "text-sm",
                  (task.due === "Today" || task.due.includes("Today")) && "text-red-400 font-medium"
                )}
              >
                {task.due}
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Tags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Linked entities */}
        {task.linkedEntities.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked records
            </p>
            <div className="flex flex-col gap-1">
              {task.linkedEntities.map((ent) => (
                <button
                  key={ent.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{ent.name}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {ent.type}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function TasksWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [tasks, setTasks] = useState<TaskItem[]>(TASKS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"table" | "board">("table");
  const [filter, setFilter] = useState<"all" | "mine" | "today" | "blocked">("all");

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null;

  const filteredTasks = tasks.filter((t) => {
    if (filter === "mine") return t.owner === "Nirmal Prince";
    if (filter === "today") return t.due === "Today" || t.due.includes("Today");
    if (filter === "blocked") return t.status === "blocked";
    return true;
  });

  const changeStatus = (id: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All tasks" },
    { key: "mine", label: "My tasks" },
    { key: "today", label: "Due today" },
    { key: "blocked", label: "Blocked" },
  ];

  const todoCount = tasks.filter((t) => t.status === "todo").length;
  const blockedCount = tasks.filter((t) => t.status === "blocked").length;
  const dueToday = tasks.filter((t) => t.due === "Today" || t.due.includes("Today")).length;

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Tasks"]}
      title="Tasks"
      description="Your task list, enriched with account context and Twin Co-worker recommendations."
      entity="task"
      projection="table"
      projectionSwitcher={["table", "board"]}
      activeProjection={view}
      onProjectionChange={(p) => setView(p as "table" | "board")}
      savedViews={["All tasks", "My tasks", "Due today", "Blocked"]}
      selected={
        selectedTask
          ? {
              id: selectedTask.id,
              title: selectedTask.title,
              type: "task",
              subtitle: `${selectedTask.entity} · ${PRIORITY_META[selectedTask.priority].label}`,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Stats + filter bar */}
          <div className="flex flex-shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">{tasks.length}</span>
                <span className="text-xs text-muted-foreground">total</span>
              </div>
              {dueToday > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                  <span className="text-sm font-semibold text-red-400">{dueToday}</span>
                  <span className="text-xs text-muted-foreground">due today</span>
                </div>
              )}
              {blockedCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  <span className="text-sm font-semibold">{blockedCount}</span>
                  <span className="text-xs text-muted-foreground">blocked</span>
                </div>
              )}
              {todoCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                  <span className="text-sm font-semibold">{todoCount}</span>
                  <span className="text-xs text-muted-foreground">to do</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    filter === f.key
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button size="sm" className="ml-2 gap-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                New task
              </Button>
            </div>
          </div>

          {/* Table view */}
          {view === "table" && (
            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="w-10 pl-4 pr-2 py-2.5" />
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Task
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-32">
                      Status
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-28">
                      Priority
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-36">
                      Owner
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-28">
                      Due
                    </th>
                    <th className="py-2.5 pr-4 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-40">
                      Tags
                    </th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onSelect={() => setSelectedId(selectedId === task.id ? null : task.id)}
                      onStatusChange={changeStatus}
                    />
                  ))}
                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-sm text-muted-foreground">
                        No tasks match this filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Board view */}
          {view === "board" && (
            <div className="flex flex-1 gap-4 overflow-x-auto p-6">
              {BOARD_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.status);
                const meta = STATUS_META[col.status];
                return (
                  <div key={col.status} className="flex w-64 flex-shrink-0 flex-col">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          {col.label}
                        </h3>
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          {colTasks.length}
                        </span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      {colTasks.map((task) => (
                        <BoardCard
                          key={task.id}
                          task={task}
                          selected={selectedId === task.id}
                          onSelect={() => setSelectedId(selectedId === task.id ? null : task.id)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Task detail panel (slides in on selection) */}
        {selectedTask && (
          <div className="w-[380px] flex-shrink-0 border-l border-border overflow-hidden">
            <TaskDetailPanel
              task={selectedTask}
              onClose={() => setSelectedId(null)}
              onStatusChange={changeStatus}
            />
          </div>
        )}
      </div>
    </ProjectionShell>
  );
}
