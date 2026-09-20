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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface BankingAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Bank account records render verbatim — institution, account type, masked
// number, balance, currency, and as-of date are independent authorized
// fields. No liquidity, runway, or cash-position verdict is inferred, and
// balances are never summed into a fabricated total.
export function BankingAdapter(props: BankingAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "bank_account"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty banking" className="rounded-lg border p-4 text-sm">
        No authorized bank accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Banking unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only bank account records for this view.
      </div>
    );
  }

  const withoutBalance = accounts.filter(
    (entity) => metadataNumber(entity, "balance", "current_balance", "available_balance") === null
  ).length;
  const withoutAsOf = accounts.filter(
    (entity) => metadataDate(entity, "as_of", "asOf", "balance_as_of", "synced_at") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Banking truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"}
            {withoutBalance > 0 ? ` · ${withoutBalance} without a balance` : ""}
            {withoutAsOf > 0 ? ` · ${withoutAsOf} without an as-of date` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">Institution</th>
              <th className="p-3">Type</th>
              <th className="p-3">Number</th>
              <th className="p-3">Balance</th>
              <th className="p-3">As of</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {accounts.map((entity) => {
              const asOf = metadataDate(entity, "as_of", "asOf", "balance_as_of", "synced_at");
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
                    {metadataText(entity, "institution", "bank", "bank_name") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "account_type", "accountType", "type") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {metadataText(entity, "masked_number", "maskedNumber", "account_number") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(
                      entity,
                      "balance",
                      "current_balance",
                      "available_balance"
                    )}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {asOf !== null ? formatShortDate(asOf) : NOT_AVAILABLE}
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
        label="Banking continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
