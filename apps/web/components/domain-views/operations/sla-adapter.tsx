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

export interface OperationsSlaAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// SLA records render verbatim — name, target, actual, and status are
// independent authorized fields. Breach is never re-derived by comparing
// target against actual; only the authorized status renders.
export function OperationsSlaAdapter(props: OperationsSlaAdapterProps) {
  const records = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "sla");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty SLA records" className="rounded-lg border p-4 text-sm">
        No authorized SLA records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="SLA records unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only SLA records for this view.
      </div>
    );
  }

  const withoutStatus = records.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">SLA evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "record" : "records"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-120 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">SLA</th>
              <th className="p-3">Target</th>
              <th className="p-3">Actual</th>
              <th className="p-3">Status</th>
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
                  {metadataText(entity, "target", "target_value", "slo") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 text-xs">
                  {metadataText(entity, "actual", "actual_value", "current") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 text-xs capitalize">
                  {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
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
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
