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

export interface RevOpsDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Deal records render verbatim — account, amount, stage, owner, probability,
// and close date are independent authorized fields. Probability renders only
// when authorized; pipeline value, win rate, and stage distribution are
// never aggregated from partial records.
export function RevOpsDashboardAdapter(props: RevOpsDashboardAdapterProps) {
  const deals = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "deal");
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty revenue operations dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized deal records were returned for this view.
      </div>
    );
  }
  if (deals.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Revenue operations dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only deal records for this view.
      </div>
    );
  }

  const withoutStage = deals.filter(
    (entity) => metadataText(entity, "stage", "deal_stage", "dealStage") === null
  ).length;
  const withoutAmount = deals.filter(
    (entity) => metadataNumber(entity, "amount", "value", "deal_value") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={deals.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Revenue operations truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{deals.length}</span> authorized{" "}
            {deals.length === 1 ? "deal" : "deals"}
            {withoutStage > 0 ? ` · ${withoutStage} without a stage` : ""}
            {withoutAmount > 0 ? ` · ${withoutAmount} without an amount` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Deal</th>
              <th className="p-3">Account</th>
              <th className="p-3">Stage</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Probability</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Close</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {deals.map((entity) => {
              const close = metadataDate(entity, "close_date", "closeDate", "expected_close");
              const probability = metadataNumber(entity, "probability", "win_probability");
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
                    {metadataText(entity, "account", "account_name", "accountName") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "stage", "deal_stage", "dealStage")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "amount", "value", "deal_value")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {probability !== null ? `${probability}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "owner_name", "deal_owner") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {close !== null ? formatShortDate(close) : NOT_AVAILABLE}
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
        label="Revenue operations continuity"
        entities={deals}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
