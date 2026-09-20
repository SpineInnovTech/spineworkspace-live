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

export interface LegalContractsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Contract records render verbatim — counterparty, type, value, status, and
// start/end dates are independent authorized fields. Expiry urgency is never
// derived from end dates, and contract value never aggregates into exposure.
export function LegalContractsAdapter(props: LegalContractsAdapterProps) {
  const contracts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "contract"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty contracts" className="rounded-lg border p-4 text-sm">
        No authorized contract records were returned for this view.
      </div>
    );
  }
  if (contracts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Contracts unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only contract records for this view.
      </div>
    );
  }

  const withoutCounterparty = contracts.filter(
    (entity) => metadataText(entity, "counterparty", "vendor", "party") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={contracts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Contract evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{contracts.length}</span> authorized{" "}
            {contracts.length === 1 ? "contract" : "contracts"}
            {withoutCounterparty > 0 ? ` · ${withoutCounterparty} without a counterparty` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Contract</th>
              <th className="p-3">Counterparty</th>
              <th className="p-3">Type</th>
              <th className="p-3">Value</th>
              <th className="p-3">Status</th>
              <th className="p-3">Start</th>
              <th className="p-3">End</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {contracts.map((entity) => {
              const start = metadataDate(entity, "start_date", "effective_date");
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
                    {start !== null ? formatShortDate(start) : NOT_AVAILABLE}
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
        label="Contract continuity"
        entities={contracts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
