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

export interface OpsAnalyticsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Ops analytics rows render name, category, value, and trend verbatim. No
// anomaly is detected, no capacity forecast is computed, and no operational
// verdict is inferred by this surface.
export function OpsAnalyticsAdapter(props: OpsAnalyticsAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "ops_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty ops analytics" className="rounded-lg border p-4 text-sm">
        No authorized ops metric records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Ops analytics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only ops metric records for this view.
      </div>
    );
  }

  const withoutValue = metrics.filter((entity) => metadataNumber(entity, "value") === null).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Ops analytics evidence</p>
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
              <th className="p-3">Category</th>
              <th className="p-3">Value</th>
              <th className="p-3">Trend</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const value = metadataNumber(entity, "value");
              const unit = metadataText(entity, "unit");
              const trend = metadataNumber(entity, "trend", "change");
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
                    {metadataText(entity, "category", "domain")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {value !== null ? `${value.toLocaleString()}${unit ?? ""}` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {trend !== null ? `${trend > 0 ? "+" : ""}${trend}%` : NOT_AVAILABLE}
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
        label="Ops analytics continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
