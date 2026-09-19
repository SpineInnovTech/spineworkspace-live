"use client";

// Recent Work Workbench — recently viewed and worked-on entities with resume
// entry points. Organized by recency and context.
//
// FIXTURE DATA — represents what the personal memory plane would return.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  Clock,
  ArrowRight,
  Building2,
  TrendingUp,
  FileText,
  Users,
  Star,
  RotateCcw,
  Link2,
} from "lucide-react";

type EntityType = "account" | "deal" | "report" | "contact" | "project";

interface RecentItem {
  id: string;
  name: string;
  type: EntityType;
  lastViewed: string;
  context: string;
  resumePoint: string;
  linkedEntities: { id: string; name: string; type: string }[];
  starred: boolean;
}

const RECENT_ITEMS: RecentItem[] = [
  {
    id: "ACC-441",
    name: "Acme Corp",
    type: "account",
    lastViewed: "2 min ago",
    context: "Renewal discussion — $480k/yr 3-year structure",
    resumePoint: "Inbox: Sarah Kimura email",
    linkedEntities: [
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
      { id: "CON-119", name: "Sarah Kimura", type: "Contact" },
    ],
    starred: true,
  },
  {
    id: "DEA-771",
    name: "Bravo Industries $180k",
    type: "deal",
    lastViewed: "15 min ago",
    context: "CFO pushback on ACV — Business Case approach",
    resumePoint: "Queue: CFO Business Case item",
    linkedEntities: [{ id: "ACC-212", name: "Bravo Industries", type: "Account" }],
    starred: false,
  },
  {
    id: "ACC-309",
    name: "CloudMatrix Inc",
    type: "account",
    lastViewed: "45 min ago",
    context: "Churn risk signal — usage down 34%",
    resumePoint: "Inbox: Twin signal item",
    linkedEntities: [{ id: "DEA-903", name: "Renewal $210k", type: "Deal" }],
    starred: false,
  },
  {
    id: "ACC-517",
    name: "Meridian Financial",
    type: "account",
    lastViewed: "1 hour ago",
    context: "Tier 1 promotion approval pending",
    resumePoint: "Approvals: Tier promotion request",
    linkedEntities: [{ id: "DEA-644", name: "Expansion $95k", type: "Deal" }],
    starred: true,
  },
  {
    id: "ACC-104",
    name: "Vertex Systems",
    type: "account",
    lastViewed: "Yesterday",
    context: "Week 3 SAML SSO onboarding blocker",
    resumePoint: "Inbox: Priya handoff item",
    linkedEntities: [],
    starred: false,
  },
  {
    id: "ACC-555",
    name: "Pinnacle Group",
    type: "account",
    lastViewed: "Yesterday",
    context: "Contract redlines — EU residency + liability cap",
    resumePoint: "Documents: Final redlined contract",
    linkedEntities: [{ id: "DEA-667", name: "$240k New Business", type: "Deal" }],
    starred: false,
  },
  {
    id: "RPT-221",
    name: "Q3 Pipeline Report",
    type: "report",
    lastViewed: "Yesterday",
    context: "$380k gap across 3 at-risk deals",
    resumePoint: "Activity: Pipeline gap signal",
    linkedEntities: [{ id: "DEA-771", name: "Bravo Industries", type: "Deal" }],
    starred: true,
  },
  {
    id: "ACC-288",
    name: "Nexus Dynamics",
    type: "account",
    lastViewed: "2 days ago",
    context: "Strategic partnership request from CEO",
    resumePoint: "Inbox: David Thornton email",
    linkedEntities: [{ id: "CON-441", name: "David Thornton", type: "Contact" }],
    starred: false,
  },
];

const TYPE_META: Record<EntityType, { icon: typeof Building2; color: string }> = {
  account: { icon: Building2, color: "text-blue-400" },
  deal: { icon: TrendingUp, color: "text-emerald-400" },
  report: { icon: FileText, color: "text-amber-400" },
  contact: { icon: Users, color: "text-sky-400" },
  project: { icon: FileText, color: "text-violet-400" },
};

export function RecentWorkWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | EntityType>("all");

  const filtered = filter === "all" ? RECENT_ITEMS : RECENT_ITEMS.filter((i) => i.type === filter);

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "account", label: "Accounts" },
    { key: "deal", label: "Deals" },
    { key: "report", label: "Reports" },
    { key: "contact", label: "Contacts" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["Recent Work"]}
      title="Recent Work"
      description="Entities you've recently accessed, organized by recency and context."
      entity="recent_entity"
      projection="feed"
      activeProjection="feed"
      savedViews={["Today", "This week", "Starred", "By type"]}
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

        <div className="space-y-2">
          {filtered.map((item) => {
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors cursor-pointer group"
              >
                <div className={cn("mt-0.5 flex-shrink-0", meta.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-medium text-foreground">{item.name}</p>
                        {item.starred && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.context}</p>
                    </div>
                    <span className="flex-shrink-0 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {item.lastViewed}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <span className="flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground">
                      <RotateCcw className="h-2.5 w-2.5" />
                      {item.resumePoint}
                    </span>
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
                <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <Clock className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No recent items in this category</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
