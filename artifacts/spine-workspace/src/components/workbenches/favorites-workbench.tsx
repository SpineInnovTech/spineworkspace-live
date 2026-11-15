"use client";

import { MemoryScopeGuide } from "./memory-scope-guide";

// Favorites Workbench — pinned and favorite entities in a grid layout.
// Cross-layer favorites: accounts, deals, reports, contacts, and documents.
//
// Read path: session BFF → Gateway `get_permitted_memory` (scope=user, category=favorite) — the
// governed personal-memory plane. Malformed entries are skipped, never cast.
// A denied read surfaces as "Access denied", not a fake empty grid.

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
  Star,
  Building2,
  TrendingUp,
  FileText,
  Users,
  ArrowRight,
  Link2,
  Grid3x3,
  List,
  Search,
} from "lucide-react";

type FavType = "account" | "deal" | "report" | "contact" | "document";

const FAV_TYPES: FavType[] = ["account", "deal", "report", "contact", "document"];

interface FavItem {
  id: string;
  name: string;
  type: FavType;
  subtitle: string;
  context: string;
  linkedEntities: { id: string; name: string; type: string }[];
  pinnedAt: string;
}

function toFavorite(entry: MemorySurfaceEntry): FavItem | null {
  if (typeof entry.value !== "object" || entry.value === null) return null;
  const value = entry.value as Record<string, unknown>;
  if (typeof value.name !== "string") return null;
  const type = FAV_TYPES.includes(value.type as FavType) ? (value.type as FavType) : null;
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
    subtitle: typeof value.subtitle === "string" ? value.subtitle : "",
    context: typeof value.context === "string" ? value.context : "",
    linkedEntities,
    pinnedAt: entry.timestamp,
  };
}



const TYPE_META: Record<FavType, { icon: typeof Star; color: string; bg: string }> = {
  account: { icon: Building2, color: "text-blue-400", bg: "bg-blue-500/10" },
  deal: { icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  report: { icon: FileText, color: "text-amber-400", bg: "bg-amber-500/10" },
  contact: { icon: Users, color: "text-sky-400", bg: "bg-sky-500/10" },
  document: { icon: FileText, color: "text-violet-400", bg: "bg-violet-500/10" },
};

export function FavoritesWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | FavType>("all");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  const { items: FAV_ITEMS, denied, unavailable } = useMemorySurface<FavItem>(
    "user",
    "favorite",
    toFavorite
  );

  const filtered = FAV_ITEMS.filter((item) => {
    if (filter !== "all" && item.type !== filter) return false;
    if (
      search &&
      !item.name.toLowerCase().includes(search.toLowerCase()) &&
      !item.subtitle.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "account", label: "Accounts" },
    { key: "deal", label: "Deals" },
    { key: "contact", label: "Contacts" },
    { key: "report", label: "Reports" },
    { key: "document", label: "Documents" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["Favorites"]}
      title="Favorites"
      description="Accounts, deals, projects, and entities you've pinned for quick access."
      entity="favorite"
      projection="dashboard"
      projectionSwitcher={["dashboard", "feed"]}
      activeProjection="dashboard"
      savedViews={["All", "Recent pins", "By type", "Collections"]}
      selected={null}
    >
      <div className="space-y-4">
        <MemoryScopeGuide current="personal" />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 flex-1 max-w-md">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search favorites..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex items-center gap-0.5 rounded-md border border-border p-0.5">
            <button
              onClick={() => setLayout("grid")}
              className={cn(
                "rounded p-1 transition-colors",
                layout === "grid" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
              )}
              title="Grid view"
            >
              <Grid3x3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setLayout("list")}
              className={cn(
                "rounded p-1 transition-colors",
                layout === "list" ? "bg-accent text-accent-foreground" : "text-muted-foreground"
              )}
              title="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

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

        {denied || unavailable ? (
          <MemorySurfaceState
            denied={denied}
            deniedMessage="You are not permitted to read personal memory."
            unavailableMessage="Favorites are temporarily unavailable."
            label="Favorites"
          />
        ) : (
          <>
        {layout === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((item) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.icon;
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0",
                        meta.bg
                      )}
                    >
                      <Icon className={cn("h-4 w-4", meta.color)} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{item.subtitle}</p>
                    </div>
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{item.context}</p>
                  <div className="mt-2 flex items-center justify-between">
                    {item.linkedEntities[0] && (
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground truncate">
                        <Link2 className="h-2.5 w-2.5" />
                        {item.linkedEntities[0].name}
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground ml-auto">
                      {item.pinnedAt}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.icon;
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 hover:border-primary/30 transition-colors cursor-pointer"
                >
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400 flex-shrink-0" />
                  <div
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg flex-shrink-0",
                      meta.bg
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5", meta.color)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{item.context}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">
                    {item.pinnedAt}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                </div>
              );
            })}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Star className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No favorites found</p>
          </div>
        )}
          </>
        )}
      </div>
    </ProjectionShell>
  );
}
