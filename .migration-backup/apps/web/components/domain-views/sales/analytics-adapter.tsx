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

export interface SalesAnalyticsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/analytics — dashboard / sales_metric
 *
 * Verbatim sales metric evidence only: name, value, unit, signed trend, and
 * period render as independent authorized fields. The donor's computed win
 * rate, cycle averages, activity score, and pipeline velocity are not
 * recomputed — a signed trend renders as the authorized figure, never
 * recolored into a performance verdict, and missing value or trend
 * discloses rather than treating as flat or zero.
 *
 * Fail-closed: any record whose entity type is not `sales_metric` renders
 * the unavailable state.
 */
export function SalesAnalyticsAdapter(props: SalesAnalyticsAdapterProps) {
  const metrics = props.entities;

  if (metrics.some((entity) => entity.entity_type.toLowerCase() !== "sales_metric")) {
    return (
      <div
        role="status"
        aria-label="Sales analytics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (metrics.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty sales analytics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized sales metric records were returned for this view.
      </div>
    );
  }

  const sorted = [...metrics].sort((a, b) => a.name.localeCompare(b.name));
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
            {noValue > 0 && ` · ${noValue} without a value`}
            {noTrend > 0 && ` · ${noTrend} without trend evidence`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Metric</th>
            <th className="pb-2 font-medium">Value</th>
            <th className="pb-2 font-medium">Trend</th>
            <th className="pb-2 font-medium">Period</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const value = metadataNumber(entity, "value", "metric_value");
            const unit = metadataText(entity, "unit", "metric_unit");
            const trend = metadataNumber(entity, "trend", "trend_percent", "change");
            return (
              <tr key={entity.id} className="border-b last:border-0">
                <td className="py-2 pr-2 font-medium">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="text-[10px] font-normal text-muted-foreground">
                    {metadataText(entity, "category", "metric_type", "family") ?? NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2 font-mono">
                  {value !== null
                    ? `${value.toLocaleString()}${unit ? ` ${unit}` : ""}`
                    : NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 font-mono">
                  {trend !== null ? `${trend > 0 ? "+" : ""}${trend}%` : NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "period", "period_label", "reporting_period") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2">
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="Sales analytics continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
