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

export interface OpsNetworkAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Network records render verbatim — type, scope, status, and throughput are
// independent authorized fields. No topology is inferred and no network
// health verdict is computed by this surface.
export function OpsNetworkAdapter(props: OpsNetworkAdapterProps) {
  const networks = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "network"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty network" className="rounded-lg border p-4 text-sm">
        No authorized network records were returned for this view.
      </div>
    );
  }
  if (networks.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Network unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only network records for this view.
      </div>
    );
  }

  const withoutStatus = networks.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={networks.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Network evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{networks.length}</span> authorized{" "}
            {networks.length === 1 ? "record" : "records"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Record</th>
              <th className="p-3">Type</th>
              <th className="p-3">Scope</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {networks.map((entity) => (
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
                  {metadataText(entity, "type", "network_type")?.replace(/_/g, " ") ??
                    NOT_AVAILABLE}
                </td>
                <td className="p-3 text-xs capitalize">
                  {metadataText(entity, "scope", "region", "zone")?.replace(/_/g, " ") ??
                    NOT_AVAILABLE}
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
        label="Network continuity"
        entities={networks}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
