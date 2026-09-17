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
  formatEntityCurrency,
  formatShortDate,
  metadataDate,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface OpsVendorsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Vendor records render verbatim — category, contract value, renewal date,
// and status are independent authorized fields. Spend is never aggregated and
// no vendor-risk verdict is inferred by this surface.
export function OpsVendorsAdapter(props: OpsVendorsAdapterProps) {
  const vendors = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "vendor"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty vendors" className="rounded-lg border p-4 text-sm">
        No authorized vendor records were returned for this view.
      </div>
    );
  }
  if (vendors.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Vendors unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only vendor records for this view.
      </div>
    );
  }

  const withoutStatus = vendors.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={vendors.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Vendor evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{vendors.length}</span> authorized{" "}
            {vendors.length === 1 ? "vendor" : "vendors"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Vendor</th>
              <th className="p-3">Category</th>
              <th className="p-3">Contract</th>
              <th className="p-3">Renewal</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {vendors.map((entity) => {
              const renewalAt = metadataDate(entity, "renewal_date", "contract_end");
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
                    {metadataText(entity, "category", "type")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "contract_value", "annual_cost")}
                  </td>
                  <td className="p-3 text-xs">
                    {renewalAt !== null ? formatShortDate(renewalAt) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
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
        label="Vendors continuity"
        entities={vendors}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
