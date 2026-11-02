"use client";

import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";

import {
  ContinuityRail,
  NOT_AVAILABLE,
  SignalPill,
  formatShortDate,
  metadataDate,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface CompanyGrowthAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function metricValue(entity: AuthorizedSpineEntity): string | null {
  const raw =
    entity.metadata?.value ??
    entity.metadata?.metric_value ??
    entity.metadata?.metricValue ??
    entity.metadata?.current_value ??
    entity.metadata?.currentValue;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw.toLocaleString();
  if (typeof raw === "string" && raw.trim() !== "") return raw;
  return null;
}

export function CompanyGrowthAdapter(props: CompanyGrowthAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "growth_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty company growth"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized growth metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Company growth unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only growth_metric records for this view.
      </div>
    );
  }

  // Metric records render verbatim: value, unit, category, period, trend, and
  // source are authorized evidence. Trends are never inferred from values;
  // categories are verbatim groups, never normalized into a taxonomy.
  const groups = new Map<string, AuthorizedSpineEntity[]>();
  let withoutCategory = 0;
  let withoutValue = 0;
  let withoutTrend = 0;
  for (const entity of metrics) {
    const category = metadataText(entity, "category", "metric_category", "metricCategory", "group");
    if (category === null) {
      withoutCategory += 1;
      const list = groups.get("Uncategorized") ?? [];
      list.push(entity);
      groups.set("Uncategorized", list);
    } else {
      const list = groups.get(category) ?? [];
      list.push(entity);
      groups.set(category, list);
    }
    if (metricValue(entity) === null) withoutValue += 1;
    if (metadataText(entity, "trend", "direction", "delta_direction") === null) withoutTrend += 1;
  }
  const ordered = [...groups.entries()].sort(
    (a, b) =>
      Number(a[0] === "Uncategorized") - Number(b[0] === "Uncategorized") ||
      a[0].localeCompare(b[0])
  );

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Growth truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutValue > 0 && ` · ${withoutValue} without a value`}
            {withoutCategory > 0 && ` · ${withoutCategory} without a category`}
            {withoutTrend > 0 && ` · ${withoutTrend} without a trend`}
          </p>
        </div>
      </div>

      {ordered.map(([category, records]) => (
        <section key={category} aria-label={`Metrics: ${category}`} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider">{category}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {records.map((entity) => {
              const value = metricValue(entity);
              const unit = metadataText(entity, "unit", "unit_label", "unitLabel");
              const trend = metadataText(entity, "trend", "direction", "delta_direction");
              const delta = metadataText(entity, "delta", "change", "change_value", "changeValue");
              const period = metadataText(
                entity,
                "period",
                "period_label",
                "periodLabel",
                "quarter"
              );
              const asOf = metadataDate(
                entity,
                "as_of",
                "asOf",
                "measured_at",
                "measuredAt",
                "date"
              );
              const source = metadataText(entity, "source", "data_source", "dataSource");
              return (
                <div key={entity.id} className="rounded-lg border bg-white border-[var(--iw-border)] p-4">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left text-xs text-muted-foreground focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="mt-1 font-mono text-2xl font-semibold">
                    {value ?? NOT_AVAILABLE}
                    {unit && <span className="ml-1 text-sm font-normal">{unit}</span>}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                    {trend && <span className="capitalize">trend {trend}</span>}
                    {delta && <span>{delta}</span>}
                    {period && <span>{period}</span>}
                    {asOf && <span>as of {formatShortDate(asOf)}</span>}
                    {source && <span>via {source}</span>}
                    {!trend && !delta && !period && !asOf && !source && NOT_AVAILABLE}
                  </p>
                  <div className="mt-2">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <ContinuityRail
        label="Company growth continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
