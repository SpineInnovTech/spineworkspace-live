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

export interface OpsRequestsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Request records render verbatim — type, requester, status, and submitted
// date are independent authorized fields. No request is approved, fulfilled,
// or triaged by this surface.
export function OpsRequestsAdapter(props: OpsRequestsAdapterProps) {
  const requests = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "request"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty requests" className="rounded-lg border p-4 text-sm">
        No authorized request records were returned for this view.
      </div>
    );
  }
  if (requests.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Requests unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only request records for this view.
      </div>
    );
  }

  const withoutStatus = requests.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={requests.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Request evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{requests.length}</span> authorized{" "}
            {requests.length === 1 ? "request" : "requests"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Request</th>
              <th className="p-3">Type</th>
              <th className="p-3">Requester</th>
              <th className="p-3">Status</th>
              <th className="p-3">Submitted</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {requests.map((entity) => {
              const submittedAt = metadataDate(entity, "submitted_at", "created_at");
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
                    {metadataText(entity, "type", "request_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "requester", "requested_by") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {submittedAt !== null ? formatShortDate(submittedAt) : NOT_AVAILABLE}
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
        label="Requests continuity"
        entities={requests}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
