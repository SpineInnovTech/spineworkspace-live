"use client";

// Personal Activity Workbench — personal operational timeline.
// Work history, AI activity, decisions, context switches, and workspace interactions.
//
// FIXTURE DATA — represents what the personal memory plane would return.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  History,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Eye,
  Edit,
  Shield,
  Link2,
} from "lucide-react";

type ActivityType = "view" | "edit" | "decision" | "ai_action" | "context_switch" | "handoff";

interface PersonalActivityEntry {
  id: string;
  type: ActivityType;
  action: string;
  entity: string;
  entityType: string;
  timestamp: string;
  detail: string;
  outcome?: "completed" | "rejected" | "pending";
}

const ENTRIES: PersonalActivityEntry[] = [
  {
    id: "PA-001",
    type: "view",
    action: "Viewed Acme Corp renewal inbox item",
    entity: "Acme Corp",
    entityType: "Account",
    timestamp: "9:14 AM",
    detail: "Read Sarah Kimura email about $480k renewal terms and SLA sign-off.",
  },
  {
    id: "PA-002",
    type: "ai_action",
    action: "Twin drafted reply to Sarah Kimura",
    entity: "Acme Corp",
    entityType: "Account",
    timestamp: "9:15 AM",
    detail: "Twin prepared a reply confirming $480k/yr 3-year structure. 91% confidence.",
    outcome: "pending",
  },
  {
    id: "PA-003",
    type: "decision",
    action: "Approved Bravo Industries queue item",
    entity: "Bravo Industries",
    entityType: "Deal",
    timestamp: "8:55 AM",
    detail: "Directed Marcus to send CFO Business Case template before discounting.",
    outcome: "completed",
  },
  {
    id: "PA-004",
    type: "view",
    action: "Viewed CloudMatrix churn signal",
    entity: "CloudMatrix Inc",
    entityType: "Account",
    timestamp: "8:31 AM",
    detail: "Reviewed Twin signal — usage down 34%, health 51/100, renewal in 47 days.",
  },
  {
    id: "PA-005",
    type: "context_switch",
    action: "Switched from Sales to Customer Success context",
    entity: "Meridian Financial",
    entityType: "Account",
    timestamp: "7:45 AM",
    detail: "Reviewed Tier 1 promotion proposal. Twin confidence 85%.",
  },
  {
    id: "PA-006",
    type: "handoff",
    action: "Received handoff from Priya Nair",
    entity: "Vertex Systems",
    entityType: "Account",
    timestamp: "Yesterday",
    detail: "Week 3 SAML SSO onboarding blocker. Escalation needed for engineering.",
  },
  {
    id: "PA-007",
    type: "edit",
    action: "Updated note: Q3 pipeline review prep",
    entity: "Q3 Pipeline",
    entityType: "Report",
    timestamp: "Yesterday",
    detail: "Added notes on 3 at-risk deals and exec review recommendations.",
  },
  {
    id: "PA-008",
    type: "decision",
    action: "Rejected proposed discount for Bravo Industries",
    entity: "Bravo Industries",
    entityType: "Deal",
    timestamp: "Yesterday",
    detail: "Directed AE to try CFO Business Case approach before offering $155k discount.",
    outcome: "rejected",
  },
];

const TYPE_META: Record<ActivityType, { icon: typeof Eye; label: string; color: string }> = {
  view: { icon: Eye, label: "View", color: "text-blue-400" },
  edit: { icon: Edit, label: "Edit", color: "text-emerald-400" },
  decision: { icon: Shield, label: "Decision", color: "text-violet-400" },
  ai_action: { icon: Sparkles, label: "AI Action", color: "text-primary" },
  context_switch: { icon: ArrowRight, label: "Switch", color: "text-orange-400" },
  handoff: { icon: ArrowRight, label: "Handoff", color: "text-amber-400" },
};

const OUTCOME_META = {
  completed: { icon: CheckCircle2, color: "text-emerald-400", label: "Completed" },
  rejected: { icon: XCircle, color: "text-red-400", label: "Rejected" },
  pending: { icon: Sparkles, color: "text-amber-400", label: "Pending" },
};

export function PersonalActivityWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | ActivityType>("all");

  const filtered = filter === "all" ? ENTRIES : ENTRIES.filter((e) => e.type === filter);

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "decision", label: "Decisions" },
    { key: "ai_action", label: "AI Activity" },
    { key: "view", label: "Views" },
    { key: "edit", label: "Edits" },
    { key: "handoff", label: "Handoffs" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["Personal", "Activity"]}
      title="Activity"
      description="Personal operational timeline. Work history, AI activity, decisions, and context switches."
      entity="personal_activity"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "Decisions", "AI activity", "This week"]}
      selected={null}
    >
      <div className="space-y-4">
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
        </div>

        <div className="space-y-1">
          {filtered.map((entry) => {
            const meta = TYPE_META[entry.type];
            const Icon = meta.icon;
            const OutcomeIcon = entry.outcome ? OUTCOME_META[entry.outcome].icon : null;
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 hover:bg-muted/30 transition-colors"
              >
                <div className={cn("mt-0.5 flex-shrink-0", meta.color)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{entry.action}</span>
                    </p>
                    <span className="flex-shrink-0 text-[11px] text-muted-foreground">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{entry.detail}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                      {meta.label}
                    </Badge>
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Link2 className="h-2.5 w-2.5" />
                      {entry.entity}
                    </span>
                    {entry.outcome && OutcomeIcon && (
                      <span
                        className={cn(
                          "flex items-center gap-1 text-[10px]",
                          OUTCOME_META[entry.outcome].color
                        )}
                      >
                        <OutcomeIcon className="h-3 w-3" />
                        {OUTCOME_META[entry.outcome].label}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <History className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No activity in this category</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
