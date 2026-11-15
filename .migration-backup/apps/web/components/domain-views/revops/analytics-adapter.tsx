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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface RevOpsAnalyticsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// RevOps metric records render verbatim — label, value, and trend are
// independent authorized fields. Win rate, average deal size, and stage
// velocity are never computed from deal records, and no efficiency verdict
// is inferred.
export function RevOpsAnalyticsAdapter(props: RevOpsAnalyticsAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "revops_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty revenue operations analytics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized analytics records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Revenue operations analytics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only analytics records for this view.
      </div>
    );
  }

  const withoutValue = metrics.filter(
    (entity) => metadataText(entity, "value", "metric_value") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Analytics truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutValue > 0 ? ` · ${withoutValue} without a value` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((entity) => (
          <article key={entity.id} className="rounded-lg border p-4 text-sm">
            <button
              type="button"
              aria-label={`Select ${entity.name}`}
              aria-pressed={props.selectedId === entity.id}
              className="w-full text-left font-medium focus-visible:ring-2"
              onClick={() => props.onSelect(entity.id)}
            >
              {metadataText(entity, "label", "metric_name", "metricName") ?? entity.name}
            </button>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-mono text-xl font-semibold">
                {metadataText(entity, "value", "metric_value") ?? NOT_AVAILABLE}
              </span>
              <span className="text-xs capitalize text-muted-foreground">
                {metadataText(entity, "trend", "direction") ?? NOT_AVAILABLE}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>{metadataText(entity, "period", "window") ?? NOT_AVAILABLE}</span>
              <SignalPill signals={signalsForEntity(entity, props.signals)} />
            </div>
          </article>
        ))}
      </div>

      <ContinuityRail
        label="Analytics continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
