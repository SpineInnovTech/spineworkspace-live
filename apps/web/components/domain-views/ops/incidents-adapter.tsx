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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface OpsIncidentsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Incident records render verbatim — severity, status, assignee, and opened
// date are independent authorized fields. No triage verdict or MTTR is
// inferred and no response action is performed by this surface.
export function OpsIncidentsAdapter(props: OpsIncidentsAdapterProps) {
  const incidents = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "incident"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty incidents" className="rounded-lg border p-4 text-sm">
        No authorized incident records were returned for this view.
      </div>
    );
  }
  if (incidents.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Incidents unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only incident records for this view.
      </div>
    );
  }

  const withoutSeverity = incidents.filter(
    (entity) => metadataText(entity, "severity") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={incidents.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Incident evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{incidents.length}</span> authorized{" "}
            {incidents.length === 1 ? "incident" : "incidents"}
            {withoutSeverity > 0 ? ` · ${withoutSeverity} without a severity` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Incident</th>
              <th className="p-3">Severity</th>
              <th className="p-3">Status</th>
              <th className="p-3">Assignee</th>
              <th className="p-3">Opened</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {incidents.map((entity) => {
              const openedAt = metadataDate(entity, "opened_at", "created_at", "started_at");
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
                    {metadataText(entity, "severity")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "assignee", "owner") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {openedAt !== null ? formatShortDate(openedAt) : NOT_AVAILABLE}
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
        label="Incidents continuity"
        entities={incidents}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
