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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface RevOpsForecastAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Forecast records render verbatim — period, closed, commit, best case,
// forecast, and quota are independent authorized fields. The donor derives
// commit and best case from multipliers; this adapter never does — missing
// columns disclose instead, and attainment percentages are never recomputed.
export function RevOpsForecastAdapter(props: RevOpsForecastAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "forecast"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty forecasts" className="rounded-lg border p-4 text-sm">
        No authorized forecast records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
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

  const withoutPeriod = records.filter(
    (entity) => metadataText(entity, "period", "quarter", "forecast_period") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Forecast truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "forecast" : "forecasts"}
            {withoutPeriod > 0 ? ` · ${withoutPeriod} without a period` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-200 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Forecast</th>
              <th className="p-3">Period</th>
              <th className="p-3">Closed</th>
              <th className="p-3">Commit</th>
              <th className="p-3">Best case</th>
              <th className="p-3">Forecast</th>
              <th className="p-3">Quota</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => (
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
                <td className="p-3 text-xs">
                  {metadataText(entity, "period", "quarter", "forecast_period") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 font-mono text-xs">
                  {formatEntityCurrency(entity, "closed", "closed_won", "closedWon")}
                </td>
                <td className="p-3 font-mono text-xs">
                  {formatEntityCurrency(entity, "commit", "commit_amount")}
                </td>
                <td className="p-3 font-mono text-xs">
                  {formatEntityCurrency(entity, "best_case", "bestCase", "upside")}
                </td>
                <td className="p-3 font-mono text-xs">
                  {formatEntityCurrency(entity, "forecast", "forecast_amount", "forecastAmount")}
                </td>
                <td className="p-3 font-mono text-xs">
                  {formatEntityCurrency(entity, "quota", "quota_amount", "target")}
                </td>
                <td className="p-3">
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Forecast continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
