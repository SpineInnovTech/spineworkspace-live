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

export interface OpsDevicesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Device records render verbatim — user, model, OS, and compliance status are
// independent authorized fields. No patch or compliance verdict is inferred
// and no fleet action is performed by this surface.
export function OpsDevicesAdapter(props: OpsDevicesAdapterProps) {
  const devices = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "device"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty devices" className="rounded-lg border p-4 text-sm">
        No authorized device records were returned for this view.
      </div>
    );
  }
  if (devices.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Devices unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only device records for this view.
      </div>
    );
  }

  const withoutStatus = devices.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={devices.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Device evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{devices.length}</span> authorized{" "}
            {devices.length === 1 ? "device" : "devices"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Device</th>
              <th className="p-3">User</th>
              <th className="p-3">Model</th>
              <th className="p-3">OS</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {devices.map((entity) => (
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
                  {metadataText(entity, "user", "assigned_to") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 text-xs">
                  {metadataText(entity, "model") ?? NOT_AVAILABLE}
                </td>
                <td className="p-3 text-xs">
                  {metadataText(entity, "os", "os_version") ?? NOT_AVAILABLE}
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
        label="Devices continuity"
        entities={devices}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
