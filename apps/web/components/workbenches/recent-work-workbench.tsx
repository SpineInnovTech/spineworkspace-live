"use client";

import { MemoryScopeGuide } from "./memory-scope-guide";

// Recent Work Workbench — recently viewed and worked-on entities with resume
// entry points. Organized by recency and context.
//
// Read path: session BFF → Gateway `get_permitted_memory` (scope=user, category=recent_entity) —
// the governed personal-memory plane. Malformed entries are skipped, never
// cast. A denied read surfaces as "Access denied", not a fake empty list.

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  useMemorySurface,
  type MemorySurfaceEntry,
  MemorySurfaceState,
} from "@/lib/spine-network/memory-surface";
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

const ENTITY_TYPES: EntityType[] = ["account", "deal", "report", "contact", "project"];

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

function toRecentItem(entry: MemorySurfaceEntry): RecentItem | null {
  if (typeof entry.value !== "object" || entry.value === null) return null;
  const value = entry.value as Record<string, unknown>;
  if (typeof value.name !== "string") return null;
  const type = ENTITY_TYPES.includes(value.type as EntityType) ? (value.type as EntityType) : null;
  if (!type) return null;
  const linkedEntities = Array.isArray(value.linkedEntities)
    ? value.linkedEntities.filter(
        (e): e is { id: string; name: string; type: string } =>
          typeof e === "object" &&
          e !== null &&
          typeof (e as { id?: unknown }).id === "string" &&
          typeof (e as { name?: unknown }).name === "string" &&
          typeof (e as { type?: unknown }).type === "string"
      )
    : [];
  return {
    id: entry.id,
    name: value.name,
    type,
    lastViewed: entry.timestamp,
    context: typeof value.context === "string" ? value.context : "",
    resumePoint: typeof value.resumePoint === "string" ? value.resumePoint : "Resume",
    linkedEntities,
    starred: value.starred === true,
  };
}



const TYPE_META: Record<EntityType, { icon: typeof Building2; color: string }> = {
  account: { icon: Building2, color: "text-blue-400" },
  deal: { icon: TrendingUp, color: "text-emerald-400" },
  report: { icon: FileText, color: "text-amber-400" },
  contact: { icon: Users, color: "text-sky-400" },
  project: { icon: FileText, color: "text-violet-400" },
};

export function RecentWorkWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [filter, setFilter] = useState<"all" | EntityType>("all");

  const { items: RECENT_ITEMS, denied, unavailable } = useMemorySurface<RecentItem>(
    "user",
    "recent_entity",
    toRecentItem
  );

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

        <div className="space-y-2.5">
          {denied || unavailable ? (
            <MemorySurfaceState
              denied={denied}
              deniedMessage="You are not permitted to read personal memory."
              unavailableMessage="Recent work is temporarily unavailable."
              label="Recent work"
            />
          ) : (
            <>
          {filtered.map((item) => {
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-[var(--iw-border)] bg-white p-4 hover:border-[var(--iw-primary)]/40 transition-colors cursor-pointer group shadow-2xs"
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
            </>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
