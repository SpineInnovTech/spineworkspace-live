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

export interface FounderCommandCenterAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Ops-metric records render name, value, unit, change, and source verbatim.
// No metric is recomputed, aggregated, or scored — change direction is an
// authorized field, never derived from the value.
export function FounderCommandCenterAdapter(props: FounderCommandCenterAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "ops_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty command center"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized ops-metric records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Command center unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only ops-metric records for this view.
      </div>
    );
  }

  const formatValue = (entity: AuthorizedSpineEntity): string => {
    const value = metadataNumber(entity, "value", "current_value");
    if (value === null) return NOT_AVAILABLE;
    const unit = metadataText(entity, "unit", "format");
    if (unit === "percent") return `${value}%`;
    if (unit === "currency") {
      const currency = metadataText(entity, "currency")?.toUpperCase() ?? "USD";
      try {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency,
          maximumFractionDigits: 0,
        }).format(value);
      } catch {
        return String(value);
      }
    }
    return value.toLocaleString();
  };

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Ops-metric evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Value</th>
              <th className="p-3">Change</th>
              <th className="p-3">Direction</th>
              <th className="p-3">Source</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const change = metadataNumber(entity, "change", "change_percent");
              const direction = metadataText(entity, "changeDirection", "change_direction");
              const source = metadataText(entity, "source", "source_system");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      onClick={() => props.onSelect(entity.id)}
                      className="w-full text-left font-medium focus-visible:ring-2"
                    >
                      {entity.name}
                    </button>
                  </td>
                  <td className="p-3 font-mono text-xs">{formatValue(entity)}</td>
                  <td className="p-3 text-xs">
                    {change === null ? NOT_AVAILABLE : `${change > 0 ? "+" : ""}${change}%`}
                  </td>
                  <td className="p-3 text-xs capitalize">{direction ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{source ?? NOT_AVAILABLE}</td>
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
        label="Command-center continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
