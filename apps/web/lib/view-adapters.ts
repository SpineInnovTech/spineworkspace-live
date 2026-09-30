/**
 * View-Kind Adapters — connect SharedWorkbench to view presentation.
 *
 * Each adapter consumes a SharedWorkbench (the canonical projection envelope)
 * and produces the data shape that view components expect.
 *
 * This is the binding layer between the Projection Engine and the UI.
 * Views never fetch Spine directly — they consume adapter output.
 *
 * Ownership: apps/web/lib/view-adapters
 * Upstream: packages/projection-engine (SharedWorkbench)
 * Downstream: apps/web/components/l1/* views
 */

import type {
  SharedWorkbench,
  SpineEntity,
  Signal,
  Capability,
  AvailableAction,
  Relationship,
  TimelineEvent,
} from "@spineworkspace/projection-engine";

// ─── Table Adapter ──────────────────────────────────────────────────────────

export interface TableViewData {
  rows: SpineEntity[];
  totalCount: number;
  columns: TableColumnDef[];
  filters: FilterDef[];
  sorts: SortDef[];
  actions: AvailableAction[];
}

export interface TableColumnDef {
  key: string;
  label: string;
  type: "text" | "status" | "number" | "currency" | "date" | "badge";
  sortable: boolean;
  width?: string;
}

export interface FilterDef {
  key: string;
  label: string;
  type: "select" | "text" | "date-range";
  options?: string[];
}

export interface SortDef {
  key: string;
  direction: "asc" | "desc";
}

export function adaptToTable(
  workbench: SharedWorkbench,
  entityType: string,
  columns?: TableColumnDef[]
): TableViewData {
  const entities = workbench.entities[entityType] ?? [];

  const defaultColumns: TableColumnDef[] = [
    { key: "name", label: "Name", type: "text", sortable: true },
    { key: "status", label: "Status", type: "badge", sortable: true },
    { key: "updated_at", label: "Updated", type: "date", sortable: true },
  ];

  return {
    rows: entities,
    totalCount: entities.length,
    columns: columns ?? defaultColumns,
    filters: [],
    sorts: [],
    actions: workbench.actions.filter(
      (a) => !a.requires_approval || workbench.governance.some((g) => g.state === "approved")
    ),
  };
}

// ─── Board (Kanban) Adapter ─────────────────────────────────────────────────

export interface BoardViewData {
  stages: BoardStage[];
  totalCount: number;
  actions: AvailableAction[];
}

export interface BoardStage {
  id: string;
  label: string;
  color?: string;
  cards: SpineEntity[];
  count: number;
}

export function adaptToBoard(
  workbench: SharedWorkbench,
  entityType: string,
  stageField: string = "stage",
  stages?: string[]
): BoardViewData {
  const entities = workbench.entities[entityType] ?? [];

  // Group entities by stage
  const stageMap = new Map<string, SpineEntity[]>();
  for (const entity of entities) {
    const stage = (entity.metadata?.[stageField] as string) ?? entity.stage ?? "uncategorized";
    if (!stageMap.has(stage)) stageMap.set(stage, []);
    stageMap.get(stage)!.push(entity);
  }

  // Use provided stages or derive from data
  const orderedStages = stages ?? [...stageMap.keys()];

  return {
    stages: orderedStages.map((stage) => ({
      id: stage,
      label: stage.charAt(0).toUpperCase() + stage.slice(1).replace(/-/g, " "),
      cards: stageMap.get(stage) ?? [],
      count: (stageMap.get(stage) ?? []).length,
    })),
    totalCount: entities.length,
    actions: workbench.actions,
  };
}

// ─── Dashboard Adapter ──────────────────────────────────────────────────────

export interface DashboardViewData {
  kpis: DashboardKPI[];
  signals: Signal[];
  recentEntities: SpineEntity[];
  recentTimeline: TimelineEvent[];
  capabilities: Capability[];
  readiness: number;
}

export interface DashboardKPI {
  id: string;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
  severity?: "positive" | "neutral" | "attention";
}

export function adaptToDashboard(workbench: SharedWorkbench): DashboardViewData {
  return {
    kpis: workbench.business_kpis.map((kpi) => ({
      id: kpi.id,
      label: kpi.name,
      value: kpi.current_value?.toString() ?? "—",
      delta: kpi.target_value
        ? `${kpi.current_value && kpi.target_value ? Math.round(((kpi.current_value - kpi.target_value) / kpi.target_value) * 100) : 0}%`
        : undefined,
      trend: kpi.current_value && kpi.target_value
        ? kpi.current_value >= kpi.target_value ? "up" : "down"
        : "flat",
      severity: kpi.current_value && kpi.target_value && kpi.current_value >= kpi.target_value
        ? "positive"
        : "attention",
    })),
    signals: workbench.signals.slice(0, 5),
    recentEntities: Object.values(workbench.entities).flat().slice(0, 10),
    recentTimeline: workbench.timeline.slice(0, 10),
    capabilities: workbench.capabilities,
    readiness: workbench.readiness.overall_score,
  };
}

// ─── Calendar Adapter ───────────────────────────────────────────────────────

export interface CalendarViewData {
  events: CalendarEvent[];
  dateRange: { start: string; end: string };
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  entity?: SpineEntity;
  type: "meeting" | "deadline" | "milestone" | "renewal";
  color?: string;
}

export function adaptToCalendar(
  workbench: SharedWorkbench,
  entityTypes: string[] = []
): CalendarViewData {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

  const entities = entityTypes.flatMap((t) => workbench.entities[t] ?? []);

  const events: CalendarEvent[] = entities
    .filter((e) => e.due_date || e.target_date || e.effective_date || e.sla_due_at)
    .map((e) => ({
      id: e.id,
      title: e.name,
      start: e.due_date ?? e.target_date ?? e.effective_date ?? e.sla_due_at ?? now.toISOString(),
      entity: e,
      type: e.entity_type.includes("renewal") ? "renewal" as const : "deadline" as const,
    }));

  return {
    events,
    dateRange: { start: monthStart, end: monthEnd },
  };
}

// ─── Feed (Timeline) Adapter ────────────────────────────────────────────────

export interface FeedViewData {
  items: FeedItem[];
  hasMore: boolean;
}

export interface FeedItem {
  id: string;
  type: "signal" | "activity" | "decision" | "milestone";
  title: string;
  description?: string;
  timestamp: string;
  actor?: string;
  entity?: SpineEntity;
  severity?: string;
  actions?: AvailableAction[];
}

export function adaptToFeed(workbench: SharedWorkbench): FeedViewData {
  const signalItems: FeedItem[] = workbench.signals.map((s) => ({
    id: s.id,
    type: "signal" as const,
    title: s.title,
    description: s.description,
    timestamp: s.timestamp,
    severity: s.severity,
    entity: Object.values(workbench.entities)
      .flat()
      .find((e) => e.id === s.entity_id),
  }));

  const timelineItems: FeedItem[] = workbench.timeline.map((t) => ({
    id: t.id,
    type: t.type.includes("decision") ? "decision" as const : "activity" as const,
    title: t.title,
    description: t.description,
    timestamp: t.timestamp,
    actor: t.actor,
  }));

  const all = [...signalItems, ...timelineItems].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return {
    items: all.slice(0, 50),
    hasMore: all.length > 50,
  };
}

// ─── Canvas Adapter ─────────────────────────────────────────────────────────

export interface CanvasViewData {
  contextBlocks: CanvasBlock[];
  twinBlocks: CanvasBlock[];
  actions: AvailableAction[];
}

export interface CanvasBlock {
  id: string;
  type: "metric" | "chart" | "table" | "timeline" | "signals" | "notes" | "twin";
  title: string;
  data: unknown;
}

export function adaptToCanvas(workbench: SharedWorkbench): CanvasViewData {
  const contextBlocks: CanvasBlock[] = [
    {
      id: "goals",
      type: "metric",
      title: "Goals",
      data: workbench.business_goals,
    },
    {
      id: "kpis",
      type: "chart",
      title: "Key Metrics",
      data: workbench.business_kpis,
    },
    {
      id: "signals",
      type: "signals",
      title: "Active Signals",
      data: workbench.signals,
    },
    {
      id: "priorities",
      type: "notes",
      title: "Current Priorities",
      data: workbench.current_priorities,
    },
  ];

  const twinBlocks: CanvasBlock[] = [
    {
      id: "twin-context",
      type: "twin",
      title: "Twin Context",
      data: workbench.twinContext,
    },
    {
      id: "proposals",
      type: "timeline",
      title: "Recent Proposals",
      data: workbench.twinContext.recent_proposals,
    },
  ];

  return {
    contextBlocks,
    twinBlocks,
    actions: workbench.actions,
  };
}

// ─── Unified Adapter ────────────────────────────────────────────────────────

export type ViewKind = "table" | "board" | "calendar" | "dashboard" | "canvas" | "feed";

export type ViewDataMap = {
  table: TableViewData;
  board: BoardViewData;
  calendar: CalendarViewData;
  dashboard: DashboardViewData;
  canvas: CanvasViewData;
  feed: FeedViewData;
};

export function adaptWorkbench<K extends ViewKind>(
  workbench: SharedWorkbench,
  kind: K,
  options?: Record<string, unknown>
): ViewDataMap[K] {
  switch (kind) {
    case "table":
      return adaptToTable(
        workbench,
        (options?.entityType as string) ?? "work_item",
        options?.columns as TableColumnDef[]
      ) as ViewDataMap[K];
    case "board":
      return adaptToBoard(
        workbench,
        (options?.entityType as string) ?? "work_item",
        (options?.stageField as string) ?? "stage",
        options?.stages as string[]
      ) as ViewDataMap[K];
    case "calendar":
      return adaptToCalendar(
        workbench,
        (options?.entityTypes as string[]) ?? []
      ) as ViewDataMap[K];
    case "dashboard":
      return adaptToDashboard(workbench) as ViewDataMap[K];
    case "canvas":
      return adaptToCanvas(workbench) as ViewDataMap[K];
    case "feed":
      return adaptToFeed(workbench) as ViewDataMap[K];
    default:
      throw new Error(`Unknown view kind: ${kind}`);
  }
}