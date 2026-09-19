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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface SupportSlaTrackerAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// SLA metric records render verbatim — name, target, actual, and status are
// independent authorized fields. The donor derived status from a `breached`
// flag; this adapter renders only the authorized status value and never
// re-derives breach state from target-vs-actual comparison.
export function SupportSlaTrackerAdapter(props: SupportSlaTrackerAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "sla_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty SLA tracker" className="rounded-lg border p-4 text-sm">
        No authorized SLA metric records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="SLA tracker unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only SLA metric records for this view.
      </div>
    );
  }

  const withoutStatus = metrics.filter(
    (entity) => metadataText(entity, "status", "sla_status") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">SLA evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Target</th>
              <th className="p-3">Actual</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => (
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
                <td className="p-3 font-mono text-xs">
                  {metadataText(entity, "target", "target_value") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 font-mono text-xs">
                  {metadataText(entity, "actual", "actual_value") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 text-xs capitalize">
                  {metadataText(entity, "status", "sla_status")?.replace(/_/g, " ") ??
                    NOT_AVAILABLE}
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
        label="SLA continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
