import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

type Fields = Record<string, unknown>;

function object(value: unknown): Fields {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Fields) : {};
}

function camel(value: string): string {
  return value.replace(/[_-]([a-z])/g, (_, character: string) => character.toUpperCase());
}

function key(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
}

const ENTITY_ALIASES: Readonly<Record<string, readonly string[]>> = {
  accounts: ["account_master", "account"],
  deals: ["deal", "opportunity"],
  contacts: ["contact"],
  tasks: ["task_item", "task"],
  engagements: ["engagement_log", "engagement"],
  risks: ["risk", "technical_risk"],
  insights: ["generated_insight", "insight"],
  campaigns: ["campaign"],
  invoices: ["invoice"],
  contracts: ["contract"],
  employees: ["employee"],
  sprints: ["sprint"],
  bugs: ["bug"],
};

const IRREGULAR_ENTITY_PLURALS: Readonly<Record<string, string>> = {
  activity: "activities",
  category: "categories",
  company: "companies",
  opportunity: "opportunities",
  policy: "policies",
};

export function projectionEntityPlural(entityType: string): string {
  const name = entityType.toLowerCase().replace(/[^a-z0-9]/g, "_");
  return IRREGULAR_ENTITY_PLURALS[name] ?? (name.endsWith("s") ? name : `${name}s`);
}

export interface ProjectedMetric {
  id: string;
  label?: string;
  value?: number | string;
  unit?: string;
  status?: string;
}

function metricValue(value: unknown): number | string | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) return value;
  return undefined;
}

/** Unwrap fields already disclosed by the authorized entity, retaining its identity/provenance. */
function entityFields(entity: unknown): Fields {
  const record = object(entity);
  const fields = { ...object(record.metadata), ...record };
  for (const [name, value] of Object.entries(fields)) {
    const alias = camel(name);
    if (!(alias in fields)) fields[alias] = value;
  }
  return fields;
}

/**
 * Adapt the existing authorized read model for the surviving domain views.
 * It does not calculate business KPIs from unrelated record counts or manufacture chart series.
 */
export function projectionViewModel(
  payload: AuthorizedProjectionPayload,
  context: ActiveContextBundle | null = null
): Fields {
  const workbench = payload.workbench;
  const wire = workbench as unknown as Fields;
  const collections: Record<string, Fields[]> = {};
  const flat: Fields = {};
  for (const [type, records] of Object.entries(workbench.entities)) {
    const name = key(type);
    const values = records.map(entityFields);
    collections[name] = values;
    for (const alias of [name, camel(name)]) flat[alias] = values;
    const plural = projectionEntityPlural(name);
    for (const alias of [plural, camel(plural)]) if (!(alias in flat)) flat[alias] = values;
  }
  for (const [alias, candidates] of Object.entries(ENTITY_ALIASES)) {
    const type = candidates.find((candidate) => candidate in collections);
    if (type && !(alias in flat)) flat[alias] = collections[type];
  }

  const selectedView = workbench.profile.selectedView;
  const selectedEntityType = selectedView?.entity ? key(selectedView.entity) : null;
  const entityAlias = selectedEntityType
    ? Object.entries(ENTITY_ALIASES).find(
        ([alias, candidates]) =>
          alias === selectedEntityType || candidates.includes(selectedEntityType)
      )?.[1]
    : undefined;
  const selectedRecords = selectedEntityType
    ? (collections[selectedEntityType] ??
      entityAlias?.map((type) => collections[type]).find(Boolean) ??
      [])
    : Object.values(collections).flat();

  const metrics: ProjectedMetric[] = [];
  const addMetric = (item: unknown) => {
    const metric = entityFields(item);
    const identifier =
      metric.kpiId ?? metric.metricId ?? metric.dimension ?? metric.key ?? metric.id;
    if (typeof identifier !== "string" || !identifier.trim()) return;
    const status = typeof metric.status === "string" ? metric.status : undefined;
    const unavailable =
      status && ["unknown", "unavailable", "restricted", "denied", "error"].includes(status);
    const value = unavailable ? undefined : metricValue(metric.currentValue ?? metric.value);
    const projectedMetric: ProjectedMetric = {
      id: identifier,
      label: typeof metric.label === "string" ? metric.label : undefined,
      value,
      unit: typeof metric.unit === "string" ? metric.unit : undefined,
      status,
    };
    // Stable IDs have one value everywhere. Explicit wire metrics supersede
    // normalized entity metrics; the verified selected context supersedes both.
    const existingIndex = metrics.findIndex((candidate) => candidate.id === identifier);
    if (existingIndex < 0) metrics.push(projectedMetric);
    else metrics[existingIndex] = projectedMetric;
  };
  for (const type of ["kpi", "kpi_state", "metric", "metric_state"]) {
    for (const metric of collections[type] ?? []) addMetric(metric);
  }
  if (Array.isArray(wire.kpis)) wire.kpis.forEach(addMetric);
  const dimensions = workbench.profile.dimensions;
  const contextMatches =
    context?.tenantId === workbench.tenant_id &&
    context.projection.projectionId === workbench.projection_id &&
    (!context.projection.viewId || context.projection.viewId === selectedView?.id) &&
    (!context.principal.workspaceId || context.principal.workspaceId === workbench.workspace_id) &&
    (!dimensions.principalId || context.principal.principalId === dimensions.principalId);
  if (contextMatches) (context.businessContext?.kpis ?? []).forEach(addMetric);

  const summary: Fields = { ...object(wire.summary) };
  const metricValues: Fields = {};
  for (const metric of metrics) {
    if (metric.value === undefined) {
      delete summary[metric.id];
      delete summary[camel(metric.id)];
      continue;
    }
    metricValues[metric.id] = metric.value;
    // Domain views use both wire dimensions and camelCase field names.
    summary[metric.id] = metric.value;
    summary[camel(metric.id)] = metric.value;
  }
  Object.assign(summary, {
    totalEntities: Object.values(workbench.entities).flat().length,
    activeSignals: workbench.signals.length,
    readinessState: workbench.readiness.overall_state,
    readinessScore: workbench.readiness.overall_score,
    pendingProposals: workbench.twinContext.recent_proposals.length,
    capabilities: workbench.capabilities.length,
  });

  const series: Fields = {};
  for (const name of [
    "monthlyTrend",
    "pipelineByStage",
    "waterfall",
    "leaderboard",
    "activityByDay",
    "closingThisWeek",
    "campaignPerformance",
    "sprintTrend",
    "bugSeverity",
    "deploymentTrend",
    "metricsTrend",
  ]) {
    const existing = wire[name] ?? flat[name];
    if (Array.isArray(existing)) series[name] = existing;
  }
  return {
    ...flat,
    ...series,
    summary,
    metrics,
    metricValues,
    selectedView,
    activeViewId: selectedView?.id,
    activeViewPath: selectedView?.path,
    selectedRecords,
    entities: selectedRecords,
    projectionId: workbench.projection_id,
    workbench,
    workspace_id: workbench.workspace_id,
    tenant_id: workbench.tenant_id,
    signals: workbench.signals,
    capabilities: workbench.capabilities,
    timeline: workbench.timeline,
    relationships: workbench.relationships,
    readiness: workbench.readiness,
    governance: workbench.governance,
    actions: workbench.actions,
    knowledge: workbench.knowledge,
    twinContext: workbench.twinContext,
    provenance: workbench.provenance,
  };
}
