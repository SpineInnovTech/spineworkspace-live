/**
 * EntityCollection — L1 entity list surface.
 *
 * Renders: summary metrics strip + stage filters + search-filtered entity rows.
 * Used for Leads, Accounts, Opportunities, Work Items — any entity type.
 */

import { useMemo, useState } from "react";
import { Plus, Clock, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { Entity, EntityType, CapabilityState } from "@/lib/platform";

// ─── Summary metrics strip ───────────────────────────────────────────────────

export interface SummaryMetric {
  label: string;
  value: string | number;
  subtext?: string;
  trend?: "up" | "down" | "flat";
}

function MetricCard({ metric }: { metric: SummaryMetric }) {
  const TrendIcon =
    metric.trend === "up" ? TrendingUp : metric.trend === "down" ? TrendingDown : Minus;
  const trendColor =
    metric.trend === "up"
      ? "text-emerald-600 dark:text-emerald-400"
      : metric.trend === "down"
      ? "text-red-600 dark:text-red-400"
      : "text-muted-foreground";

  return (
    <div className="rounded-xl border border-border bg-card p-4 min-w-[140px]">
      <p className="text-xs text-muted-foreground mb-1">{metric.label}</p>
      <p className="text-2xl font-bold text-foreground tabular-nums">{metric.value}</p>
      {(metric.subtext || metric.trend) && (
        <div className={`flex items-center gap-1 mt-1 text-xs ${trendColor}`}>
          {metric.trend && <TrendIcon className="w-3 h-3" />}
          {metric.subtext && <span>{metric.subtext}</span>}
        </div>
      )}
    </div>
  );
}

// ─── Stage filter bar ────────────────────────────────────────────────────────

export interface StageFilter {
  id: string;
  label: string;
  count?: number;
}

function FilterBar({
  filters,
  active,
  onSelect,
}: {
  filters: StageFilter[];
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {filters.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => onSelect(f.id)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors flex items-center gap-1.5 ${
            active === f.id
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground border border-border hover:text-foreground"
          }`}
        >
          {f.label}
          {f.count !== undefined && (
            <span
              className={`text-xs tabular-nums ${
                active === f.id ? "text-primary-foreground/70" : "text-muted-foreground"
              }`}
            >
              {f.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Entity row ───────────────────────────────────────────────────────────────

function ScorePip({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 w-20 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <span className="text-xs font-medium text-foreground tabular-nums w-6 text-right">
        {value}
      </span>
    </div>
  );
}

export function stageBadge(stage: string): string {
  const map: Record<string, string> = {
    new: "bg-primary/10 text-primary",
    contacted: "bg-secondary text-secondary-foreground",
    qualified: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    converted: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    lost: "bg-muted text-muted-foreground",
    active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    "at-risk": "bg-red-500/10 text-red-600 dark:text-red-400",
    onboarding: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    churned: "bg-muted text-muted-foreground",
    proposal: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    discovery: "bg-primary/10 text-primary",
    negotiation: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    won: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    lost_deal: "bg-muted text-muted-foreground",
    open: "bg-primary/10 text-primary",
    "in-progress": "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    review: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    done: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  };
  return map[stage] ?? "bg-muted text-muted-foreground";
}

function EntityRow({
  entity,
  onClick,
}: {
  entity: Entity;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-card/80 group"
    >
      <div className="flex items-center justify-between gap-4">
        {/* Avatar + name + subtext */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {entity.avatarInitials ?? entity.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
              {entity.name}
            </p>
            {entity.subtext && (
              <p className="text-sm text-muted-foreground truncate">{entity.subtext}</p>
            )}
          </div>
        </div>

        {/* Right side: score + source + stage */}
        <div className="flex items-center gap-4 shrink-0">
          {entity.score && <ScorePip value={entity.score.value} />}
          {entity.source && (
            <span className="hidden rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground lg:inline">
              {entity.source}
            </span>
          )}
          {entity.tags && entity.tags.length > 0 && (
            <span className="hidden rounded-md bg-muted/60 px-2 py-1 text-xs text-muted-foreground xl:inline">
              {entity.tags[0]}
            </span>
          )}
          <span
            className={`rounded-md px-2 py-1 text-xs font-medium ${stageBadge(entity.stage)}`}
          >
            {entity.stageLabel}
          </span>
        </div>
      </div>
    </button>
  );
}

// ─── Pending sync indicator ──────────────────────────────────────────────────

function PendingSyncBar({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Clock className="w-3.5 h-3.5" />
      {count} change{count === 1 ? "" : "s"} pending sync
    </div>
  );
}

// ─── EntityCollection ─────────────────────────────────────────────────────────

export interface EntityCollectionProps {
  entityType: EntityType;
  title: string;
  description?: string;
  entities: Entity[];
  isLoading: boolean;
  capabilityState: CapabilityState;
  search: string;
  /** Stage filters passed in from parent (from platform index) */
  stageFilters: StageFilter[];
  metrics?: SummaryMetric[];
  pendingSync?: number;
  onEntitySelect: (id: string) => void;
  onAddEntity?: () => void;
}

export function EntityCollection({
  entityType,
  title,
  description,
  entities,
  isLoading,
  capabilityState,
  search,
  stageFilters,
  metrics,
  pendingSync = 0,
  onEntitySelect,
  onAddEntity,
}: EntityCollectionProps) {
  const [activeFilter, setActiveFilter] = useState("all");

  const filtered = useMemo(() => {
    return entities.filter((e) => {
      if (activeFilter !== "all" && e.stage !== activeFilter) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        e.name.toLowerCase().includes(q) ||
        (e.subtext ?? "").toLowerCase().includes(q) ||
        (e.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [entities, search, activeFilter]);

  // Compute stage counts for filter badges
  const filtersWithCounts: StageFilter[] = stageFilters.map((f) => ({
    ...f,
    count:
      f.id === "all"
        ? entities.length
        : entities.filter((e) => e.stage === f.id).length,
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <PendingSyncBar count={pendingSync} />
          {onAddEntity && (
            <button
              type="button"
              onClick={onAddEntity}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              Add {entityType === "lead" ? "Lead" : entityType === "account" ? "Account" : entityType}
            </button>
          )}
        </div>
      </header>

      {/* Metrics strip */}
      {metrics && metrics.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {metrics.map((m) => (
            <MetricCard key={m.label} metric={m} />
          ))}
        </div>
      )}

      {/* Capability state banner */}
      {capabilityState === "context-assembling" && (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 flex items-center gap-2 text-sm text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
          Context assembling — waiting for connected data
        </div>
      )}
      {capabilityState === "awaiting-data" && (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 flex items-center gap-2 text-sm text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
          Waiting for connected data
        </div>
      )}

      {/* Filters */}
      <FilterBar
        filters={filtersWithCounts}
        active={activeFilter}
        onSelect={setActiveFilter}
      />

      {/* Rows */}
      <div className="space-y-3">
        {isLoading && entities.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Loading...
          </div>
        )}
        {!isLoading && filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No {title.toLowerCase()} match. Adjust filters or add your first entry.
          </div>
        )}
        {filtered.map((entity) => (
          <EntityRow key={entity.id} entity={entity} onClick={() => onEntitySelect(entity.id)} />
        ))}
      </div>
    </div>
  );
}
