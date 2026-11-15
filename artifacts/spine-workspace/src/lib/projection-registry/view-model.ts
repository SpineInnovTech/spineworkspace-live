import type {
  CanvasBlockDefinition,
  ProjectionManifest,
  ViewManifest,
  ViewMetricDefinition,
} from "./types";

export interface PreviewMetric {
  id: string;
  label: string;
  value: number;
  displayValue: string;
  delta: string;
  emphasis: "positive" | "neutral" | "attention";
}

export interface PreviewRecord {
  id: string;
  name: string;
  status: "Healthy" | "On track" | "Needs attention" | "At risk";
  owner: string;
  score: number;
  updated: string;
  amount: number;
  progress: number;
}

export interface PreviewBoardColumn {
  id: string;
  label: string;
  records: PreviewRecord[];
}

export interface PreviewEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  owner: string;
  status: PreviewRecord["status"];
}

export interface PreviewTimelineItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
}

export interface DomainViewModel {
  preview: true;
  previewLabel: string;
  runtimeStatus: "not-invoked";
  entity: string;
  metrics: PreviewMetric[];
  records: PreviewRecord[];
  boardColumns: PreviewBoardColumn[];
  events: PreviewEvent[];
  timeline: PreviewTimelineItem[];
  canvasBlocks: CanvasBlockDefinition[];
  signals: string[];
  sourceSystems: string[];
}

function hash(input: string): number {
  let value = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function seeded(input: string, min: number, max: number): number {
  const span = max - min + 1;
  return min + (hash(input) % span);
}

function metricValue(metric: ViewMetricDefinition, seed: string): PreviewMetric {
  const raw = seeded(`${seed}:${metric.id}`, 7, 96);
  let value = raw;
  let displayValue = String(raw);

  if (metric.format === "percent") {
    value = seeded(`${seed}:${metric.id}:percent`, 42, 98);
    displayValue = `${value}%`;
  } else if (metric.format === "score") {
    value = seeded(`${seed}:${metric.id}:score`, 58, 96);
    displayValue = `${value}/100`;
  } else if (metric.format === "currency") {
    value = seeded(`${seed}:${metric.id}:currency`, 18, 920) * 1000;
    displayValue = `$${Math.round(value / 1000)}K`;
  } else if (metric.format === "duration") {
    value = seeded(`${seed}:${metric.id}:duration`, 1, 48);
    displayValue = `${value}h`;
  }

  const deltaValue = seeded(`${seed}:${metric.id}:delta`, 1, 18);
  return {
    id: metric.id,
    label: metric.label,
    value,
    displayValue,
    delta: `${metric.emphasis === "attention" ? "-" : "+"}${deltaValue}%`,
    emphasis: metric.emphasis ?? "neutral",
  };
}

const owners = ["Nirmal", "Aarav", "Maya", "Ishaan", "Riya", "Arjun", "Meera", "Vikram"];
const statuses: PreviewRecord["status"][] = ["Healthy", "On track", "Needs attention", "At risk"];

function makeRecords(projection: ProjectionManifest, view: ViewManifest): PreviewRecord[] {
  const count = view.kind === "dashboard" ? 8 : 10;
  const entityLabel = view.entity
    ? view.entity.charAt(0).toUpperCase() + view.entity.slice(1)
    : "Entity";
  return Array.from({ length: count }, (_, index) => {
    const seed = `${projection.id}:${view.path}:record:${index}`;
    return {
      id: `${view.path}-${index + 1}`,
      name: `${entityLabel} ${String(index + 1).padStart(2, "0")}`,
      status: statuses[seeded(`${seed}:status`, 0, statuses.length - 1)],
      owner: owners[seeded(`${seed}:owner`, 0, owners.length - 1)],
      score: seeded(`${seed}:score`, 52, 98),
      updated: `2026-08-${String(seeded(`${seed}:date`, 1, 28)).padStart(2, "0")}`,
      amount: seeded(`${seed}:amount`, 8, 420) * 1000,
      progress: seeded(`${seed}:progress`, 18, 96),
    };
  });
}

function makeBoard(records: PreviewRecord[]): PreviewBoardColumn[] {
  const columns = [
    { id: "planned", label: "Planned" },
    { id: "active", label: "Active" },
    { id: "attention", label: "Needs attention" },
    { id: "complete", label: "Complete" },
  ];
  return columns.map((column, columnIndex) => ({
    ...column,
    records: records.filter((_, index) => index % columns.length === columnIndex),
  }));
}

function makeEvents(projection: ProjectionManifest, view: ViewManifest): PreviewEvent[] {
  return Array.from({ length: 6 }, (_, index) => {
    const seed = `${projection.id}:${view.path}:event:${index}`;
    return {
      id: `${view.path}-event-${index + 1}`,
      title: `${view.label}: ${view.entity} ${index + 1}`,
      date: `2026-08-${String(10 + index).padStart(2, "0")}`,
      time: `${String(9 + (index % 6)).padStart(2, "0")}:00`,
      owner: owners[seeded(`${seed}:owner`, 0, owners.length - 1)],
      status: statuses[seeded(`${seed}:status`, 0, statuses.length - 1)],
    };
  });
}

function makeTimeline(projection: ProjectionManifest, view: ViewManifest): PreviewTimelineItem[] {
  return Array.from({ length: 6 }, (_, index) => ({
    id: `${view.path}-timeline-${index + 1}`,
    title: `${view.entity} context updated`,
    detail: `${view.label} received a normalized Spine context update and refreshed its working set.`,
    timestamp: `2026-08-${String(7 - Math.min(index, 6)).padStart(2, "0")} ${String(9 + index).padStart(2, "0")}:15`,
    actor:
      index % 2 === 0
        ? "Spine"
        : owners[seeded(`${projection.id}:${view.path}:actor:${index}`, 0, owners.length - 1)],
  }));
}

export function buildDomainViewModel(
  projection: ProjectionManifest,
  view: ViewManifest
): DomainViewModel {
  const seed = `${projection.id}:${view.path}`;
  const records = makeRecords(projection, view);
  const metrics = (view.metrics ?? []).map((metric) => metricValue(metric, seed));

  return {
    preview: true,
    previewLabel: "Shell preview — typed demo data, no persistence",
    runtimeStatus: "not-invoked",
    entity: view.entity ? view.entity.charAt(0).toUpperCase() + view.entity.slice(1) : "Entity",
    metrics,
    records,
    boardColumns: makeBoard(records),
    events: makeEvents(projection, view),
    timeline: makeTimeline(projection, view),
    canvasBlocks: view.canvas ?? [
      { id: "metrics", type: "metric", title: `${view.label} metrics` },
      { id: "working-set", type: "table", title: `${view.label} working set` },
      { id: "signals", type: "signals", title: "Signals & attention" },
      { id: "twin", type: "twin", title: "Twin context" },
    ],
    signals: view.signals ?? [
      `${view.label} items requiring attention`,
      `Recent changes affecting ${view.entity.toLowerCase()}`,
      "Cross-system context is ready for Spine hydration",
    ],
    sourceSystems: [],
  };
}
