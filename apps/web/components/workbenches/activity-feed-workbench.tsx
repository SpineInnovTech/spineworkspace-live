"use client";

// Activity Feed Workbench — real-time signal timeline from Spine.
// Surfaces entity updates, team activity, deal progression, external signals,
// and governance events as a unified chronological feed.
//
// No timeline read is bound. The feed stays empty until Spine timeline is wired.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  Activity,
  TrendingUp,
  AlertTriangle,
  Shield,
  User, 
  MessageSquare, 
  RefreshCw,
  Link2} from "lucide-react";

type ActivityKind =
  | "entity_update"
  | "deal_progress"
  | "signal"
  | "governance"
  | "team"
  | "communication";

interface ActivityEntry {
  id: string;
  kind: ActivityKind;
  actor: string;
  actorInitials: string;
  action: string;
  entity: string;
  entityType: string;
  timestamp: string;
  detail: string;
  linkedEntities: { id: string; name: string; type: string }[];
}



const KIND_META: Record<ActivityKind, { icon: typeof Activity; label: string; color: string }> = {
  entity_update: { icon: RefreshCw, label: "Update", color: "text-blue-400" },
  deal_progress: { icon: TrendingUp, label: "Deal", color: "text-emerald-400" },
  signal: { icon: AlertTriangle, label: "Signal", color: "text-amber-400" },
  governance: { icon: Shield, label: "Governance", color: "text-violet-400" },
  team: { icon: User, label: "Team", color: "text-orange-400" },
  communication: { icon: MessageSquare, label: "Comms", color: "text-sky-400" },
};

const ACTIVITY_ENTRIES: ActivityEntry[] = [];

export function ActivityFeedWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | ActivityKind>("all");

  const filtered =
    filter === "all" ? ACTIVITY_ENTRIES : ACTIVITY_ENTRIES.filter((e) => e.kind === filter);

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "signal", label: "Signals" },
    { key: "deal_progress", label: "Deals" },
    { key: "governance", label: "Governance" },
    { key: "team", label: "Team" },
    { key: "communication", label: "Comms" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Activity Feed"]}
      title="Activity Feed"
      description="Operational activity for this workspace: account updates, workflow events, provider changes, task updates, approvals, and agent actions."
      entity="timeline_event"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "Signals only", "Deals", "Governance"]}
      selected={null}
    >
      <div className="space-y-4">
        {/* Filter bar */}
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

        {/* Timeline */}
        <div className="space-y-2">
          {filtered.map((entry) => {
            const meta = KIND_META[entry.kind];
            const Icon = meta.icon;
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-xl border border-[var(--iw-border)] bg-white p-3.5 hover:bg-[var(--iw-bg-primary)] transition-colors shadow-2xs"
              >
                <div className="flex flex-col items-center gap-1">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                    {entry.actorInitials}
                  </div>
                  <div
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background"
                    )}
                  >
                    <Icon className={cn("h-3 w-3", meta.color)} />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{entry.actor}</span>
                      <span className="text-muted-foreground"> {entry.action} </span>
                      <span className="font-medium">{entry.entity}</span>
                    </p>
                    <span className="flex-shrink-0 text-[11px] text-muted-foreground">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{entry.detail}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                      {meta.label}
                    </Badge>
                    {entry.linkedEntities.slice(0, 2).map((ent) => (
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
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <Activity className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No activity in this category</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
