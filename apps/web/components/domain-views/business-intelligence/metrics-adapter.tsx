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

export interface BiMetricsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// KPI records render name, value, unit, target, and change direction
// verbatim. No KPI is recomputed, aggregated, or scored against its target —
// variance is never derived.
export function BiMetricsAdapter(props: BiMetricsAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "kpi"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty metrics" className="rounded-lg border p-4 text-sm">
        No authorized KPI records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Metrics unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only KPI records for this view.
      </div>
    );
  }

  const withoutValue = metrics.filter(
    (entity) => metadataNumber(entity, "value", "current_value") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">KPI evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "KPI" : "KPIs"}
            {withoutValue > 0 ? ` · ${withoutValue} without a value` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">KPI</th>
              <th className="p-3">Category</th>
              <th className="p-3">Value</th>
              <th className="p-3">Target</th>
              <th className="p-3">Change</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const value = metadataNumber(entity, "value", "current_value");
              const unit = metadataText(entity, "unit");
              const target = metadataNumber(entity, "target", "target_value");
              const change = metadataNumber(entity, "change", "trend");
              const direction = metadataText(entity, "change_direction", "changeDirection");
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
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "category", "department")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {value !== null ? `${value.toLocaleString()}${unit ?? ""}` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {target !== null ? target.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {change !== null
                      ? `${change > 0 ? "+" : ""}${change}%${direction ? ` ${direction}` : ""}`
                      : direction ?? NOT_AVAILABLE}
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
        label="Metrics continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
