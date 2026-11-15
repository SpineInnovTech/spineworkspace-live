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

export interface PersonalDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Personal metric records render verbatim — name, value, unit, period, and
// trend are independent authorized fields. The donor computed today's
// remaining-task counts locally; this adapter never derives task counts or
// completion state from unrelated records.
export function PersonalDashboardAdapter(props: PersonalDashboardAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "personal_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty personal dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized personal metric records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Personal dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only personal metric records for this view.
      </div>
    );
  }

  const withoutValue = metrics.filter(
    (entity) => metadataNumber(entity, "value", "metric_value", "score") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Personal truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutValue > 0 ? ` · ${withoutValue} without a value` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Value</th>
              <th className="p-3">Unit</th>
              <th className="p-3">Period</th>
              <th className="p-3">Trend</th>
              <th className="p-3">Recorded</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const value = metadataNumber(entity, "value", "metric_value", "score");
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
                    {value !== null ? value.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "unit", "metric_unit") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "period", "metric_period", "window") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "trend", "direction")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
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
        label="Personal continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
