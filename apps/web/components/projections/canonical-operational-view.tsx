"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  Tag,
  Zap} from "lucide-react";
import type {
  AuthorizedProjectionPayload,
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance} from "@/components/projections/domain-view-shell";
import type { ResolvedDomainView } from "@/components/projections/domain-view-shell";

type WorkbenchReadiness = AuthorizedProjectionPayload["workbench"]["readiness"];

const STALE_SOURCE_MS = 60 * 60 * 1000;
const SEVERITY_RANK: Record<AuthorizedSignal["severity"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

// Metadata keys already rendered by dedicated slots or too verbose for columns.
const DERIVED_COLUMN_EXCLUDE = new Set([
  "description",
  "notes",
  "priority",
  "stage",
  "amount",
  "objective",
  "risk",
]);

export interface CanonicalOperationalViewProps {
  _view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  readiness?: WorkbenchReadiness;
  provenance?: AuthorizedWorkbenchProvenance;
  now?: Date;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface SharedViewProps {
  view: ResolvedDomainView;
  entities: AuthorizedSpineEntity[];
  signalsByEntity: Map<string, AuthorizedSignal[]>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  now: Date;
}

export function CanonicalOperationalView({
  view,
  entities,
  signals,
  readiness,
  provenance,
  now = new Date(),
  selectedId,
  onSelect,
}: CanonicalOperationalViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const signalsByEntity = useMemo(() => {
    const map = new Map<string, AuthorizedSignal[]>();
    for (const signal of signals) {
      if (!signal.entity_id) continue;
      const bucket = map.get(signal.entity_id);
      if (bucket) bucket.push(signal);
      else map.set(signal.entity_id, [signal]);
    }
    return map;
  }, [signals]);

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

  const shared: SharedViewProps = {
    view,
    entities: filteredEntities,
    signalsByEntity,
    selectedId,
    onSelect,
    now,
  };

  const body = (() => {
    switch (view.kind) {
      case "board":
        return <BoardView {...shared} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
      case "dashboard":
        return <DashboardView {...shared} signals={signals} readiness={readiness} />;
      case "feed":
        return <FeedView {...shared} />;
      case "calendar":
        return <CalendarView {...shared} />;
      case "table":
      default:
        return <TableView {...shared} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
    }
  })();

  return (
    <div className="space-y-4">
      <FreshnessStrip provenance={provenance} now={now} />
      {body}
    </div>
  );
}

// ─── Freshness Strip ─────────────────────────────────────────────────────────

function FreshnessStrip({
  provenance,
  now,
}: {
  provenance?: AuthorizedWorkbenchProvenance;
  now: Date;
}) {
  if (!provenance) return null;
  const sources: Array<{ label: string; readAt: string }> = [
    { label: "Spine", readAt: provenance.spine_read_at },
    { label: "Knowledge", readAt: provenance.knowledge_read_at },
    { label: "Signals", readAt: provenance.signals_read_at },
  ];
  const staleSources = sources.filter(({ readAt }) => {
    const parsed = Date.parse(readAt);
    return !Number.isFinite(parsed) || now.getTime() - parsed > STALE_SOURCE_MS;
  });
  const stale = staleSources.length > 0;

  return (
    <div
      role="status"
      aria-label="Source freshness"
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border px-3 py-1.5 text-[11px] ${
        stale
          ? "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-400"
          : "border-border/60 bg-muted/20 text-muted-foreground"
      }`}
    >
      {stale && (
        <span className="inline-flex items-center gap-1 font-semibold">
          <AlertTriangle className="h-3 w-3" /> Stale sources
        </span>
      )}
      {sources.map(({ label, readAt }) => {
        const parsed = Date.parse(readAt);
        const age = Number.isFinite(parsed) ? now.getTime() - parsed : NaN;
        const isStale = !Number.isFinite(age) || age > STALE_SOURCE_MS;
        return (
          <span key={label} className="inline-flex items-center gap-1 font-mono">
            <Clock className="h-3 w-3" />
            {label}: {Number.isFinite(age) ? formatAge(age) : "unreported"}
            {isStale && " (stale)"}
          </span>
        );
      })}
      <span className="ml-auto font-mono">
        composed {formatAge(now.getTime() - Date.parse(provenance.composed_at))}
      </span>
    </div>
  );
}

function formatAge(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ─── Signal Badge ─────────────────────────────────────────────────────────────

function SignalBadge({ signals }: { signals: AuthorizedSignal[] | undefined }) {
  if (!signals || signals.length === 0) return null;
  const worst = signals.reduce((a, b) =>
    SEVERITY_RANK[b.severity] > SEVERITY_RANK[a.severity] ? b : a
  );
  const color =
    worst.severity === "critical" || worst.severity === "high"
      ? "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400"
      : worst.severity === "medium"
        ? "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400"
        : "bg-muted text-muted-foreground border-border";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold uppercase tracking-wider text-[9px] px-1.5 py-0.5 ${color}`}
      title={signals.map((s) => s.title).join("; ")}
      aria-label={`${signals.length} signal${signals.length === 1 ? "" : "s"}, worst ${worst.severity}`}
    >
      <Zap className="h-2.5 w-2.5" />
      {signals.length}
    </span>
  );
}

// ─── Table View ─────────────────────────────────────────────────────────────

function deriveMetadataColumns(entities: AuthorizedSpineEntity[]): string[] {
  const counts = new Map<string, number>();
  for (const entity of entities) {
    for (const [key, value] of Object.entries(entity.metadata ?? {})) {
      if (DERIVED_COLUMN_EXCLUDE.has(key)) continue;
      if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean")
        continue;
      if (typeof value === "string" && (value.length === 0 || value.length > 60)) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([key]) => key);
}

function columnLabel(key: string): string {
  return key.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function TableView({
  view,
  entities,
  signalsByEntity,
  selectedId,
  onSelect,
  searchQuery,
  setSearchQuery,
}: SharedViewProps & {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}) {
  const derivedColumns = useMemo(() => deriveMetadataColumns(entities), [entities]);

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
              {derivedColumns.map((key) => (
                <th key={key} className="px-4 py-3">
                  {columnLabel(key)}
                </th>
              ))}
              <th className="px-4 py-3">Signals</th>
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
                  {derivedColumns.map((key) => (
                    <td key={key} className="px-4 py-3 text-xs text-muted-foreground">
                      {formatMetadataValue(entity.metadata?.[key])}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <SignalBadge signals={signalsByEntity.get(entity.id)} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                    <span>
                      {entity.source_tool ||
                        entity.provenance?.source_tool_name ||
                        "canonical-spine"}
                    </span>
                    {typeof entity.provenance?.confidence === "number" && (
                      <span className="block text-[10px] text-muted-foreground/70">
                        {Math.round(entity.provenance.confidence * 100)}% conf
                      </span>
                    )}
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

function formatMetadataValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString();
  return String(value);
}

// ─── Board / Kanban View ────────────────────────────────────────────────────

const CANONICAL_STAGE_ORDER = [
  "open",
  "triage",
  "backlog",
  "in_progress",
  "active",
  "review",
  "evaluating",
  "pending",
  "resolved",
  "completed",
  "done",
  "closed",
  "closed-won",
  "closed-lost",
];

function entityStage(entity: AuthorizedSpineEntity): string {
  return ((entity.metadata?.stage as string) || entity.status || "open")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function BoardView({
  view,
  entities,
  signalsByEntity,
  selectedId,
  onSelect,
  searchQuery,
  setSearchQuery,
}: SharedViewProps & {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}) {
  const columns = useMemo(() => {
    const grouped = new Map<string, AuthorizedSpineEntity[]>();
    for (const entity of entities) {
      const stage = entityStage(entity);
      const bucket = grouped.get(stage);
      if (bucket) bucket.push(entity);
      else grouped.set(stage, [entity]);
    }
    const orderedStages = [...grouped.keys()].sort((a, b) => {
      const ai = CANONICAL_STAGE_ORDER.indexOf(a);
      const bi = CANONICAL_STAGE_ORDER.indexOf(b);
      if (ai !== -1 || bi !== -1) {
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      }
      return a.localeCompare(b);
    });
    const shown = orderedStages.slice(0, 6);
    const overflow = orderedStages.slice(6);
    const cols = shown.map((stage) => ({
      id: stage,
      label: columnLabel(stage),
      items: grouped.get(stage) ?? [],
    }));
    if (overflow.length > 0) {
      cols.push({
        id: "__other",
        label: "Other",
        items: overflow.flatMap((stage) => grouped.get(stage) ?? []),
      });
    }
    return cols;
  }, [entities]);

  const gridClass =
    columns.length <= 3
      ? "grid grid-cols-1 md:grid-cols-3 gap-4 items-start"
      : "grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4 items-start";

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
          {entities.length} cards across {columns.length} stages
        </div>
      </div>

      <div className={gridClass}>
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
                        <span className="flex items-center gap-1">
                          <SignalBadge signals={signalsByEntity.get(entity.id)} />
                          <StatusBadge status={entity.status} compact />
                        </span>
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

const READINESS_LABEL: Record<WorkbenchReadiness["overall_state"], string> = {
  off: "Off",
  adding: "Adding",
  seeded: "Seeded",
  live: "Live",
};

function DashboardView({
  view: _view,
  entities,
  signals,
  signalsByEntity,
  readiness,
  selectedId,
  onSelect,
}: SharedViewProps & {
  signals: AuthorizedSignal[];
  readiness?: WorkbenchReadiness;
}) {
  const activeCount = entities.filter((e) => e.status === "active" || e.status === "open").length;
  const criticalSignals = signals.filter((s) => s.severity === "critical" || s.severity === "high");
  const entityTypeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entity of entities) {
      counts.set(entity.entity_type, (counts.get(entity.entity_type) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 4);
  }, [entities]);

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
          <div className="text-2xl font-bold mt-1 text-primary">
            {readiness ? `${Math.round(readiness.overall_score)}%` : "—"}
          </div>
          <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="h-3 w-3" />{" "}
            {readiness ? READINESS_LABEL[readiness.overall_state] : "Not reported"}
          </div>
        </div>
      </div>

      {entityTypeCounts.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {entityTypeCounts.map(([type, count]) => (
            <span
              key={type}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/30 px-2.5 py-1 text-[11px] font-mono text-muted-foreground"
            >
              <Tag className="h-3 w-3" />
              {type} · {count}
            </span>
          ))}
        </div>
      )}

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
                  <span className="flex items-center gap-1">
                    <SignalBadge signals={signalsByEntity.get(entity.id)} />
                    <StatusBadge status={entity.status} compact />
                  </span>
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

function FeedView({ entities, signalsByEntity, selectedId, onSelect }: SharedViewProps) {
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
                  isSelected
                    ? "border-primary bg-primary"
                    : "border-muted-foreground group-hover:border-primary"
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
                  <span className="flex items-center gap-2">
                    <SignalBadge signals={signalsByEntity.get(entity.id)} />
                    <span className="text-xs text-muted-foreground font-mono">
                      {formatDate(entity.updated_at)}
                    </span>
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Type: <span className="font-mono text-foreground">{entity.entity_type}</span> •
                  Status: <span className="font-medium text-foreground">{entity.status}</span>
                </div>
                {entity.provenance?.source_tool_name && (
                  <div className="mt-1 text-[11px] text-muted-foreground/80 font-mono">
                    via {entity.provenance.source_tool_name}
                    {typeof entity.provenance.confidence === "number" &&
                      ` · ${Math.round(entity.provenance.confidence * 100)}% conf`}
                  </div>
                )}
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

function CalendarView({ entities, signalsByEntity, selectedId, onSelect }: SharedViewProps) {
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
              <div className="mt-1 text-xs text-muted-foreground font-mono">
                {entity.entity_type}
              </div>
              <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1">
                  <StatusBadge status={entity.status} compact />
                  <SignalBadge signals={signalsByEntity.get(entity.id)} />
                </span>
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
