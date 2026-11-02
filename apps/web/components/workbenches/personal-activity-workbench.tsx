"use client";

import { MemoryScopeGuide } from "./memory-scope-guide";

// Personal Activity Workbench — personal operational timeline.
// Work history, AI activity, decisions, context switches, and workspace interactions.
//
// Read path: session BFF → Gateway `get_permitted_memory` (scope=user, category=personal_activity) —
// the governed personal-memory plane. Malformed entries are skipped, never
// cast. A denied read surfaces as "Access denied", not a fake empty timeline.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  useMemorySurface,
  type MemorySurfaceEntry,
  MemorySurfaceState,
} from "@/lib/spine-network/memory-surface";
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

const ACTIVITY_TYPES: ActivityType[] = [
  "view",
  "edit",
  "decision",
  "ai_action",
  "context_switch",
  "handoff",
];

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

function toActivityEntry(entry: MemorySurfaceEntry): PersonalActivityEntry | null {
  if (typeof entry.value !== "object" || entry.value === null) return null;
  const value = entry.value as Record<string, unknown>;
  if (typeof value.action !== "string" || typeof value.detail !== "string") return null;
  const type = ACTIVITY_TYPES.includes(value.type as ActivityType)
    ? (value.type as ActivityType)
    : null;
  if (!type) return null;
  const outcome =
    value.outcome === "completed" || value.outcome === "rejected" || value.outcome === "pending"
      ? value.outcome
      : undefined;
  return {
    id: entry.id,
    type,
    action: value.action,
    entity: typeof value.entity === "string" ? value.entity : "Unlinked",
    entityType: typeof value.entityType === "string" ? value.entityType : "",
    timestamp: entry.timestamp,
    detail: value.detail,
    outcome,
  };
}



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

export function PersonalActivityWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | ActivityType>("all");

  const { items: ENTRIES, denied, unavailable } = useMemorySurface<PersonalActivityEntry>(
    "user",
    "personal_activity",
    toActivityEntry
  );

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
      breadcrumb={["Personal", "My Activity"]}
      title="My Activity"
      description="Actions performed by or involving you: history, views, executions, approvals, edits, and Twin interactions."
      entity="personal_activity"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "Decisions", "AI activity", "This week"]}
      selected={null}
    >
      <div className="space-y-4">
        <MemoryScopeGuide current="personal" />
        <div className="flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-1.5 text-xs transition-colors",
                filter === f.key
                  ? "bg-[var(--iw-navy)] font-semibold text-white shadow-xs"
                  : "text-muted-foreground hover:bg-[var(--iw-bg-primary)] hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {denied || unavailable ? (
            <MemorySurfaceState
              denied={denied}
              deniedMessage="You are not permitted to read personal memory."
              unavailableMessage="Personal activity is temporarily unavailable."
              label="Personal activity"
            />
          ) : (
            <>
          {filtered.map((entry) => {
            const meta = TYPE_META[entry.type];
            const Icon = meta.icon;
            const OutcomeIcon = entry.outcome ? OUTCOME_META[entry.outcome].icon : null;
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-xl border border-[var(--iw-border)] bg-white p-3.5 hover:bg-[var(--iw-bg-primary)] transition-colors shadow-2xs"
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
            </>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
