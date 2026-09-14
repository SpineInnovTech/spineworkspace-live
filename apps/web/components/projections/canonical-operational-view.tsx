"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Search,
  Tag,
} from "lucide-react";
import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
} from "@/components/projections/domain-view-shell";
import type { ResolvedDomainView } from "@/components/projections/domain-view-shell";

export interface CanonicalOperationalViewProps {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function CanonicalOperationalView({
  view,
  entities,
  signals,
  selectedId,
  onSelect,
}: CanonicalOperationalViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEntities = useMemo(() => {
    if (!searchQuery.trim()) return entities;
    const query = searchQuery.toLowerCase();
    return entities.filter(
      (e) =>
        e.name?.toLowerCase().includes(query) ||
        e.entity_type?.toLowerCase().includes(query) ||
        e.status?.toLowerCase().includes(query) ||
        e.id.toLowerCase().includes(query)
    );
  }, [entities, searchQuery]);

  switch (view.kind) {
    case "board":
      return (
        <BoardView
          view={view}
          entities={filteredEntities}
          selectedId={selectedId}
          onSelect={onSelect}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      );
    case "dashboard":
      return (
        <DashboardView
          view={view}
          entities={filteredEntities}
          signals={signals}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      );
    case "feed":
      return (
        <FeedView
          view={view}
          entities={filteredEntities}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      );
    case "calendar":
      return (
        <CalendarView
          view={view}
          entities={filteredEntities}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      );
    case "table":
    default:
      return (
        <TableView
          view={view}
          entities={filteredEntities}
          selectedId={selectedId}
          onSelect={onSelect}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      );
  }
}

// ─── Table View ─────────────────────────────────────────────────────────────

function TableView({
  view,
  entities,
  selectedId,
  onSelect,
  searchQuery,
  setSearchQuery,
}: {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={`Search ${view.label.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-input bg-background pl-9 pr-3 py-1.5 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          {entities.length} {entities.length === 1 ? "record" : "records"}
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
            <tr>
              <th className="px-4 py-3">Name / Label</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Last Updated</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {entities.map((entity) => {
              const isSelected = selectedId === entity.id;
              return (
                <tr
                  key={entity.id}
                  onClick={() => onSelect(entity.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-primary/10 border-l-4 border-l-primary font-medium"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{entity.name}</span>
                      {entity.metadata?.priority && (
                        <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 font-semibold">
                          {String(entity.metadata.priority)}
                        </span>
                      )}
                    </div>
                    {entity.metadata?.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {String(entity.metadata.description)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-muted font-mono text-muted-foreground">
                      <Tag className="h-3 w-3" />
                      {entity.entity_type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={entity.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                    {entity.source_tool || entity.provenance?.source_tool_name || "canonical-spine"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(entity.updated_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(entity.id);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                    >
                      Inspect <ArrowRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Board / Kanban View ────────────────────────────────────────────────────

function BoardView({
  view,
  entities,
  selectedId,
  onSelect,
  searchQuery,
  setSearchQuery,
}: {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}) {
  const columns = useMemo(() => {
    const defaultStages = ["open", "in_progress", "review", "completed"];
    const groups: Record<string, AuthorizedSpineEntity[]> = {
      open: [],
      in_progress: [],
      review: [],
      completed: [],
    };

    for (const entity of entities) {
      const stage = (
        (entity.metadata?.stage as string) ||
        entity.status ||
        "open"
      ).toLowerCase();
      if (groups[stage]) {
        groups[stage].push(entity);
      } else if (stage.includes("prog") || stage.includes("active") || stage.includes("qual")) {
        groups.in_progress.push(entity);
      } else if (stage.includes("review") || stage.includes("eval") || stage.includes("pend")) {
        groups.review.push(entity);
      } else if (stage.includes("done") || stage.includes("close") || stage.includes("won")) {
        groups.completed.push(entity);
      } else {
        groups.open.push(entity);
      }
    }

    return [
      { id: "open", label: "Triage / Backlog", items: groups.open },
      { id: "in_progress", label: "In Progress / Active", items: groups.in_progress },
      { id: "review", label: "Review / Evaluating", items: groups.review },
      { id: "completed", label: "Resolved / Complete", items: groups.completed },
    ];
  }, [entities]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={`Search ${view.label.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-input bg-background pl-9 pr-3 py-1.5 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          {entities.length} cards across 4 stages
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
        {columns.map((col) => (
          <div
            key={col.id}
            className="rounded-lg border border-border/80 bg-muted/20 p-3 space-y-3 min-h-[420px]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {col.label}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted font-mono font-medium">
                {col.items.length}
              </span>
            </div>

            <div className="space-y-2">
              {col.items.length === 0 ? (
                <div className="text-xs text-muted-foreground/60 text-center py-8 border border-dashed rounded-md">
                  Empty stage
                </div>
              ) : (
                col.items.map((entity) => {
                  const isSelected = selectedId === entity.id;
                  return (
                    <div
                      key={entity.id}
                      onClick={() => onSelect(entity.id)}
                      className={`p-3 rounded-lg border bg-card cursor-pointer transition-all shadow-xs ${
                        isSelected
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-sm text-foreground line-clamp-2">
                          {entity.name}
                        </span>
                        <StatusBadge status={entity.status} compact />
                      </div>

                      {entity.metadata?.amount && (
                        <div className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          ${Number(entity.metadata.amount).toLocaleString()}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/50 pt-2">
                        <span className="font-mono text-[10px]">{entity.entity_type}</span>
                        <span>{formatDate(entity.updated_at)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard View ─────────────────────────────────────────────────────────

function DashboardView({
  view,
  entities,
  signals,
  selectedId,
  onSelect,
}: {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const activeCount = entities.filter((e) => e.status === "active" || e.status === "open").length;
  const criticalSignals = signals.filter((s) => s.severity === "critical" || s.severity === "high");

  return (
    <div className="space-y-6">
      {criticalSignals.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-medium text-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>Operational Signals Requiring Attention ({criticalSignals.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {criticalSignals.slice(0, 4).map((sig) => (
              <div
                key={sig.id}
                className="text-xs p-2.5 rounded border border-amber-500/20 bg-background/50 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold">{sig.title}</div>
                  <div className="text-muted-foreground line-clamp-1">{sig.description}</div>
                </div>
                <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 font-bold">
                  {sig.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg border border-border bg-card">
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Total Entities
          </div>
          <div className="text-2xl font-bold mt-1">{entities.length}</div>
          <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
            <Layers className="h-3 w-3" /> Governed Spine records
          </div>
        </div>

        <div className="p-4 rounded-lg border border-border bg-card">
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Active / In Flight
          </div>
          <div className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
            {activeCount}
          </div>
          <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> Operational state
          </div>
        </div>

        <div className="p-4 rounded-lg border border-border bg-card">
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Critical Signals
          </div>
          <div className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">
            {criticalSignals.length}
          </div>
          <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> Requiring triage
          </div>
        </div>

        <div className="p-4 rounded-lg border border-border bg-card">
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Readiness Index
          </div>
          <div className="text-2xl font-bold mt-1 text-primary">100%</div>
          <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="h-3 w-3" /> Real-time projection
          </div>
        </div>
      </div>

      {/* Entity Focus Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Priority Domain Records</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {entities.map((entity) => {
            const isSelected = selectedId === entity.id;
            return (
              <div
                key={entity.id}
                onClick={() => onSelect(entity.id)}
                className={`p-3.5 rounded-lg border bg-card cursor-pointer transition-all shadow-xs ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-sm line-clamp-1">{entity.name}</span>
                  <StatusBadge status={entity.status} compact />
                </div>
                <div className="mt-2 text-xs text-muted-foreground line-clamp-2">
                  {entity.metadata?.description
                    ? String(entity.metadata.description)
                    : `Entity type: ${entity.entity_type} from ${entity.source_tool || "Spine"}`}
                </div>
                <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-mono">{entity.id}</span>
                  <span>{formatDate(entity.updated_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Feed / Timeline View ───────────────────────────────────────────────────

function FeedView({
  view,
  entities,
  selectedId,
  onSelect,
}: {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const sorted = [...entities].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="relative border-l-2 border-border ml-4 pl-6 space-y-6">
        {sorted.map((entity) => {
          const isSelected = selectedId === entity.id;
          return (
            <div
              key={entity.id}
              onClick={() => onSelect(entity.id)}
              className="relative group cursor-pointer"
            >
              <div
                className={`absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 bg-background transition-colors ${
                  isSelected ? "border-primary bg-primary" : "border-muted-foreground group-hover:border-primary"
                }`}
              />
              <div
                className={`p-4 rounded-lg border bg-card transition-all ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border group-hover:border-border/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-foreground">{entity.name}</span>
                  <span className="text-xs text-muted-foreground font-mono">
                    {formatDate(entity.updated_at)}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Type: <span className="font-mono text-foreground">{entity.entity_type}</span> • Status:{" "}
                  <span className="font-medium text-foreground">{entity.status}</span>
                </div>
                {entity.metadata?.notes && (
                  <p className="mt-2 text-xs bg-muted/30 p-2 rounded text-muted-foreground border border-border/50">
                    {String(entity.metadata.notes)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Calendar View ──────────────────────────────────────────────────────────

function CalendarView({
  view,
  entities,
  selectedId,
  onSelect,
}: {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Calendar className="h-4 w-4" />
        <span>Chronological scheduled events and renewal commitments</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {entities.map((entity) => {
          const isSelected = selectedId === entity.id;
          return (
            <div
              key={entity.id}
              onClick={() => onSelect(entity.id)}
              className={`p-4 rounded-lg border bg-card cursor-pointer transition-all ${
                isSelected
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div className="text-xs text-primary font-semibold flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(entity.updated_at)}
              </div>
              <div className="font-semibold text-sm mt-2 text-foreground">{entity.name}</div>
              <div className="mt-1 text-xs text-muted-foreground font-mono">{entity.entity_type}</div>
              <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-xs">
                <StatusBadge status={entity.status} compact />
                <span className="text-muted-foreground font-mono text-[10px]">{entity.id}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function StatusBadge({ status, compact }: { status?: string; compact?: boolean }) {
  const s = (status || "unknown").toLowerCase();
  let bg = "bg-muted text-muted-foreground";

  if (s.includes("active") || s.includes("open") || s.includes("won") || s.includes("resolved")) {
    bg = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
  } else if (s.includes("pending") || s.includes("review") || s.includes("in_progress")) {
    bg = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
  } else if (s.includes("urgent") || s.includes("critical") || s.includes("blocked")) {
    bg = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium uppercase tracking-wider ${
        compact ? "text-[9px] px-1.5 py-0.2" : "text-[10px] px-2 py-0.5"
      } ${bg}`}
    >
      {status || "unknown"}
    </span>
  );
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}
