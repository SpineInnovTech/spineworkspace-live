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

export interface SalesDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/dashboard — dashboard / pipeline_metric
 *
 * Verbatim pipeline metric evidence only: name, value, unit, period, and
 * trend render as independent authorized fields. The donor dashboard's
 * computed win rate, stage roll-ups, and rep leaderboard are not inherited —
 * no pipeline, forecast, or performance state is derived from unrelated
 * metrics, and a missing value discloses rather than zeros.
 *
 * Fail-closed: any record whose entity type is not `pipeline_metric`
 * renders the unavailable state.
 */
export function SalesDashboardAdapter(props: SalesDashboardAdapterProps) {
  const metrics = props.entities;

  if (metrics.some((entity) => entity.entity_type.toLowerCase() !== "pipeline_metric")) {
    return (
      <div
        role="status"
        aria-label="Sales dashboard unavailable"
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
        aria-label="Empty sales dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized pipeline metric records were returned for this view.
      </div>
    );
  }

  const sorted = [...metrics].sort((a, b) => a.name.localeCompare(b.name));
  const withoutValue = metrics.filter(
    (entity) => metadataNumber(entity, "value", "metric_value") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Sales truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutValue > 0 && ` · ${withoutValue} without a value`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Metric</th>
            <th className="pb-2 font-medium">Value</th>
            <th className="pb-2 font-medium">Unit</th>
            <th className="pb-2 font-medium">Period</th>
            <th className="pb-2 font-medium">Trend</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const value = metadataNumber(entity, "value", "metric_value");
            const unit = metadataText(entity, "unit", "metric_unit");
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
                    {metadataText(entity, "metric_name", "metricName") ?? entity.name}
                  </button>
                  <p className="text-[10px] font-normal text-muted-foreground">
                    {metadataText(entity, "category", "metric_type", "family") ?? NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2 font-mono">
                  {value !== null
                    ? `${value.toLocaleString("en-US")}${unit === "%" ? "%" : ""}`
                    : NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">{unit ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "period", "time_period", "period_label") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 capitalize">
                  {metadataText(entity, "trend", "direction") ?? NOT_AVAILABLE}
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
        label="Sales dashboard continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
