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
  formatEntityCurrency,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface FinanceDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Revenue metric records render verbatim — name, value, unit, period, and
// category are independent authorized fields. Values render currency-aware
// when the record authorizes a currency, missing values are disclosed, and
// no burn, runway, or growth state is derived from unrelated metrics.
export function FinanceDashboardAdapter(props: FinanceDashboardAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "revenue_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty finance dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized revenue metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Finance dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only revenue metric records for this view.
      </div>
    );
  }

  const withoutValue = metrics.filter(
    (entity) => metadataNumber(entity, "value", "metric_value", "amount") === null
  ).length;
  const withoutCategory = metrics.filter(
    (entity) => metadataText(entity, "category", "metric_type", "family") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Finance truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutValue > 0 ? ` · ${withoutValue} without a value` : ""}
            {withoutCategory > 0 ? ` · ${withoutCategory} without a category` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Category</th>
              <th className="p-3">Value</th>
              <th className="p-3">Unit</th>
              <th className="p-3">Period</th>
              <th className="p-3">Trend</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const value = metadataNumber(entity, "value", "metric_value", "amount");
              const unit = metadataText(entity, "unit");
              const isCurrency = metadataText(entity, "currency", "currencyCode") !== null;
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
                      {metadataText(entity, "metric_name", "metricName") ?? entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "category", "metric_type", "family") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {value !== null
                      ? isCurrency
                        ? formatEntityCurrency(entity, "value", "metric_value", "amount")
                        : `${value.toLocaleString()}${unit === "%" ? "%" : ""}`
                      : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">{unit ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "period", "time_period") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "trend", "direction") ?? NOT_AVAILABLE}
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
        label="Finance dashboard continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
