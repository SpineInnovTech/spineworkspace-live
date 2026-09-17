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

export interface OpsLicensesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// License records render verbatim — seat counts and expiry are independent
// authorized fields. Utilization is never recomputed from seats and no
// renewal verdict is inferred from expiry.
export function OpsLicensesAdapter(props: OpsLicensesAdapterProps) {
  const licenses = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "license"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty licenses" className="rounded-lg border p-4 text-sm">
        No authorized license records were returned for this view.
      </div>
    );
  }
  if (licenses.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Licenses unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only license records for this view.
      </div>
    );
  }

  const withoutStatus = licenses.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={licenses.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">License evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{licenses.length}</span> authorized{" "}
            {licenses.length === 1 ? "license" : "licenses"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">License</th>
              <th className="p-3">Vendor</th>
              <th className="p-3">Seats</th>
              <th className="p-3">Status</th>
              <th className="p-3">Expiry</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {licenses.map((entity) => {
              const seatsTotal = metadataNumber(entity, "seats_total", "seats");
              const seatsUsed = metadataNumber(entity, "seats_used", "used_seats");
              const expiresAt = metadataDate(entity, "expires_at", "expiry_date", "renewal_date");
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
                  <td className="p-3 text-xs">
                    {metadataText(entity, "vendor") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {seatsUsed !== null && seatsTotal !== null
                      ? `${seatsUsed}/${seatsTotal}`
                      : seatsTotal !== null
                        ? seatsTotal.toLocaleString()
                        : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {expiresAt !== null ? formatShortDate(expiresAt) : NOT_AVAILABLE}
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
        label="Licenses continuity"
        entities={licenses}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
