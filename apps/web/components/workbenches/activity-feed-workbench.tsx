"use client";

// Activity Feed Workbench — real-time signal timeline from Spine.
// Surfaces entity updates, team activity, deal progression, external signals,
// and governance events as a unified chronological feed.
//
// FIXTURE DATA — represents what the Spine timeline would return. No fabricated APIs.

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
  ArrowRight,
  MessageSquare,
  FileText,
  RefreshCw,
  Link2,
} from "lucide-react";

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

const ACTIVITY_ENTRIES: ActivityEntry[] = [
  {
    id: "ACT-001",
    kind: "signal",
    actor: "Twin Co-worker",
    actorInitials: "TW",
    action: "detected churn risk signal",
    entity: "CloudMatrix Inc",
    entityType: "Account",
    timestamp: "8:31 AM",
    detail:
      "Usage telemetry shows 34% drop in API calls over 14 days. Health score dropped 74 → 51.",
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
  },
  {
    id: "ACT-002",
    kind: "deal_progress",
    actor: "Marcus Webb",
    actorInitials: "MW",
    action: "flagged pricing concern on deal",
    entity: "Bravo Industries",
    entityType: "Deal",
    timestamp: "8:52 AM",
    detail: "CFO pushback on $180k ACV. Champion requesting phased rollout or pilot pricing.",
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
      { id: "ACC-212", name: "Bravo Industries", type: "Account" },
    ],
  },
  {
    id: "ACT-003",
    kind: "entity_update",
    actor: "System",
    actorInitials: "SY",
    action: "updated account health score",
    entity: "Meridian Financial",
    entityType: "Account",
    timestamp: "7:45 AM",
    detail:
      "Health score increased from 82 to 87. ARR trajectory and expansion signals driving the change.",
    linkedEntities: [{ id: "ACC-517", name: "Meridian Financial", type: "Account" }],
  },
  {
    id: "ACT-004",
    kind: "governance",
    actor: "Twin Co-worker",
    actorInitials: "TW",
    action: "submitted approval request",
    entity: "Meridian Financial",
    entityType: "Account",
    timestamp: "7:45 AM",
    detail:
      "Proposed Tier 1 promotion based on $580k projected ARR and 3 executive sponsors engaged.",
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
  },
  {
    id: "ACT-005",
    kind: "communication",
    actor: "Sarah Kimura",
    actorInitials: "SK",
    action: "sent email re: renewal",
    entity: "Acme Corp",
    entityType: "Account",
    timestamp: "9:14 AM",
    detail:
      "Needs SLA sign-off and multi-year pricing discussion before board meeting on the 15th.",
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    ],
  },
  {
    id: "ACT-006",
    kind: "team",
    actor: "Priya Nair",
    actorInitials: "PN",
    action: "handed off onboarding escalation",
    entity: "Vertex Systems",
    entityType: "Account",
    timestamp: "Yesterday",
    detail:
      "Week 3 SAML SSO blocker — IT team needs engineering involvement. CTO wants exec update.",
    linkedEntities: [{ id: "ACC-104", name: "Vertex Systems", type: "Account" }],
  },
  {
    id: "ACT-007",
    kind: "deal_progress",
    actor: "Linda Foster",
    actorInitials: "LF",
    action: "sent final redlines for contract",
    entity: "Pinnacle Group",
    entityType: "Account",
    timestamp: "Mon",
    detail:
      "Legal accepted standard terms. EU data residency and liability cap remain before signing.",
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
  },
  {
    id: "ACT-008",
    kind: "signal",
    actor: "Twin Co-worker",
    actorInitials: "TW",
    action: "identified pipeline gap",
    entity: "Q3 Pipeline",
    entityType: "Report",
    timestamp: "Mon",
    detail: "$380k gap between current pipeline and Q3 target across 3 at-risk deals.",
    linkedEntities: [{ id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" }],
  },
];

const KIND_META: Record<ActivityKind, { icon: typeof Activity; label: string; color: string }> = {
  entity_update: { icon: RefreshCw, label: "Update", color: "text-blue-400" },
  deal_progress: { icon: TrendingUp, label: "Deal", color: "text-emerald-400" },
  signal: { icon: AlertTriangle, label: "Signal", color: "text-amber-400" },
  governance: { icon: Shield, label: "Governance", color: "text-violet-400" },
  team: { icon: User, label: "Team", color: "text-orange-400" },
  communication: { icon: MessageSquare, label: "Comms", color: "text-sky-400" },
};

export function ActivityFeedWorkbench({ destination }: { destination: ProjectionDestination }) {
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
      breadcrumb={["Communications", "Activity"]}
      title="Activity Feed"
      description="Real-time signals from your work, your team, and your connected accounts."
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

        {/* Timeline */}
        <div className="space-y-1">
          {filtered.map((entry) => {
            const meta = KIND_META[entry.kind];
            const Icon = meta.icon;
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 hover:bg-muted/30 transition-colors"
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
