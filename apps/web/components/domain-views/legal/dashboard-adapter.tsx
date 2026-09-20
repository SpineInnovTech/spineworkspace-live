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

export interface LegalDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Contract records render verbatim — counterparty, type, value, status, and
// end date are independent authorized fields. The donor bucketed contracts
// into "Expiring Soon" by date arithmetic; this adapter renders end dates
// verbatim and never derives expiry or renewal urgency.
export function LegalDashboardAdapter(props: LegalDashboardAdapterProps) {
  const contracts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "contract"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty legal dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized contract records were returned for this view.
      </div>
    );
  }
  if (contracts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Legal dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only contract records for this view.
      </div>
    );
  }

  const withoutStatus = contracts.filter(
    (entity) => metadataText(entity, "status", "contract_status") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={contracts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Legal truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{contracts.length}</span> authorized{" "}
            {contracts.length === 1 ? "contract" : "contracts"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Contract</th>
              <th className="p-3">Counterparty</th>
              <th className="p-3">Type</th>
              <th className="p-3">Value</th>
              <th className="p-3">Status</th>
              <th className="p-3">End date</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {contracts.map((entity) => {
              const end = metadataDate(entity, "end_date", "expiry_date", "expires_at");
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
                    {metadataText(entity, "counterparty", "vendor", "party") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "type", "contract_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "value", "contract_value", "amount")}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "status", "contract_status")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {end !== null ? formatShortDate(end) : NOT_AVAILABLE}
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
        label="Legal continuity"
        entities={contracts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
