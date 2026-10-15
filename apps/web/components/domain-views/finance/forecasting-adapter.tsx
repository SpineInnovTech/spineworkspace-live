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

export interface ForecastingAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Forecast records render verbatim — period, forecast, actual, variance,
// and scenario label are independent authorized fields. Variance renders
// only when authorized, never recomputed as actual − forecast, and no
// plan-attainment or confidence verdict is inferred from partial records.
export function ForecastingAdapter(props: ForecastingAdapterProps) {
  const forecasts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "forecast"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty forecasts" className="rounded-lg border p-4 text-sm">
        No authorized forecasts were returned for this view.
      </div>
    );
  }
  if (forecasts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Forecasts unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only forecast records for this view.
      </div>
    );
  }

  const withoutForecast = forecasts.filter(
    (entity) => metadataNumber(entity, "forecast_amount", "forecastAmount", "amount") === null
  ).length;
  const withoutActual = forecasts.filter(
    (entity) => metadataNumber(entity, "actual_amount", "actualAmount", "actual") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={forecasts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Forecast truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{forecasts.length}</span> authorized{" "}
            {forecasts.length === 1 ? "forecast" : "forecasts"}
            {withoutForecast > 0 ? ` · ${withoutForecast} without a forecast figure` : ""}
            {withoutActual > 0 ? ` · ${withoutActual} without an actual figure` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Period</th>
              <th className="p-3">Scenario</th>
              <th className="p-3">Forecast</th>
              <th className="p-3">Actual</th>
              <th className="p-3">Variance</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {forecasts.map((entity) => {
              const _variance = metadataNumber(entity, "variance", "variance_amount");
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
                      {metadataText(entity, "period", "month", "time_period") ?? entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "scenario", "case", "model") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "forecast_amount", "forecastAmount", "amount")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "actual_amount", "actualAmount", "actual")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "variance", "variance_amount")}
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
        label="Forecasts continuity"
        entities={forecasts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
