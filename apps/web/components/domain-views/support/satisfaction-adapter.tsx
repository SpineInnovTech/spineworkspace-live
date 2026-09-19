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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface SupportSatisfactionAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Satisfaction records render verbatim — metric name, score, scale, period,
// and response count are independent authorized fields. The donor aggregated a
// star distribution from raw responses; this adapter never recomputes scores
// or distributions from partial records.
export function SupportSatisfactionAdapter(props: SupportSatisfactionAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "csat_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty satisfaction view"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized satisfaction metric records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Satisfaction view unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only satisfaction metric records for this view.
      </div>
    );
  }

  const withoutScore = metrics.filter(
    (entity) => metadataNumber(entity, "score", "value", "csat", "nps") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Satisfaction evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutScore > 0 ? ` · ${withoutScore} without a score` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Score</th>
              <th className="p-3">Scale</th>
              <th className="p-3">Responses</th>
              <th className="p-3">Period</th>
              <th className="p-3">Recorded</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const score = metadataNumber(entity, "score", "value", "csat", "nps");
              const responses = metadataNumber(
                entity,
                "response_count",
                "responses",
                "sample_size"
              );
              const recorded = metadataDate(entity, "recorded_at", "measured_at", "updated_at");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {score !== null ? score : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "scale", "score_scale", "unit") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {responses !== null ? responses : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "period", "metric_period", "window") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {recorded !== null ? formatShortDate(recorded) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Satisfaction continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
