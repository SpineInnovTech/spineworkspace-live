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

export interface AnalyticsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Marketing metric records render verbatim — name, value, unit, trend, and
// period are independent authorized fields. A signed trend renders as the
// authorized figure, never recolored into a performance verdict; missing
// trend or value is disclosed, never treated as flat or zero.
export function AnalyticsAdapter(props: AnalyticsAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "marketing_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty marketing analytics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized marketing metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Marketing analytics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only marketing metric records for this view.
      </div>
    );
  }

  const noValue = metrics.filter(
    (entity) => metadataNumber(entity, "value", "metric_value") === null
  ).length;
  const noTrend = metrics.filter(
    (entity) => metadataNumber(entity, "trend", "trend_percent", "change") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Analytics truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {noValue > 0 ? ` · ${noValue} without a value` : ""}
            {noTrend > 0 ? ` · ${noTrend} without trend evidence` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Value</th>
              <th className="p-3">Trend</th>
              <th className="p-3">Period</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const value = metadataNumber(entity, "value", "metric_value");
              const unit = metadataText(entity, "unit", "metric_unit");
              const trend = metadataNumber(entity, "trend", "trend_percent", "change");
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
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {metadataText(entity, "category", "metric_type", "family") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {value !== null
                      ? `${value.toLocaleString()}${unit ? ` ${unit}` : ""}`
                      : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {trend !== null ? `${trend > 0 ? "+" : ""}${trend}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {metadataText(entity, "period", "period_label", "reporting_period") ??
                      NOT_AVAILABLE}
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
