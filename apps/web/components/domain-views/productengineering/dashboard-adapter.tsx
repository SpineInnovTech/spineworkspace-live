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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface EngineeringDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Engineering metrics render verbatim — name, value, unit, trend, category,
// and period are independent authorized fields. Velocity, cycle time, and
// deployment frequency are never recomputed from other records, and no
// delivery-health verdict is inferred.
export function EngineeringDashboardAdapter(props: EngineeringDashboardAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "engineering_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty engineering metrics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized engineering metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Engineering metrics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only engineering metric records for this view.
      </div>
    );
  }

  const withoutValue = metrics.filter(
    (entity) => metadataNumber(entity, "value", "metric_value", "metricValue") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Engineering truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutValue > 0 ? ` · ${withoutValue} without a value` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((entity) => {
          const value = metadataNumber(entity, "value", "metric_value", "metricValue");
          const unit = metadataText(entity, "unit");
          const trend = metadataText(entity, "trend", "direction");
          const period = metadataText(entity, "period", "window");
          const category = metadataText(entity, "category", "group");
          return (
            <article key={entity.id} className="rounded-lg border p-4 text-sm">
              <button
                type="button"
                aria-label={`Select ${entity.name}`}
                aria-pressed={props.selectedId === entity.id}
                className="w-full text-left font-medium focus-visible:ring-2"
                onClick={() => props.onSelect(entity.id)}
              >
                {metadataText(entity, "metric_name", "metricName", "label") ?? entity.name}
              </button>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-xl font-semibold">
                  {value !== null ? value.toLocaleString() : NOT_AVAILABLE}
                </span>
                <span className="text-xs text-muted-foreground">{unit ?? ""}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="capitalize">{trend ?? NOT_AVAILABLE}</span>
                <span>{period ?? NOT_AVAILABLE}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span className="capitalize">{category ?? NOT_AVAILABLE}</span>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Engineering metrics continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
