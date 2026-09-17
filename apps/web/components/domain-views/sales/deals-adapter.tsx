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
  metadataDate,
  metadataNumber,
  metadataText,
  formatShortDate,
  signalsForEntity,
} from "./shared";

export interface SalesDealsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/deals — table / deal
 *
 * Verbatim deal evidence only: stage, amount, probability, owner, close
 * date, account/contact linkage, source, timestamps. No weighted pipeline,
 * no forecast category, no risk band, no win likelihood — probability is
 * rendered as an authorized field, never promoted into a forecast.
 *
 * Fail-closed: any record whose entity type is not `deal` renders the
 * unavailable state.
 */
export function SalesDealsAdapter(props: SalesDealsAdapterProps) {
  const deals = props.entities;

  if (deals.some((entity) => entity.entity_type.toLowerCase() !== "deal")) {
    return (
      <div role="status" aria-label="Deals unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (deals.length === 0) {
    return (
      <div role="status" aria-label="Empty deals" className="rounded-lg border p-4 text-sm">
        No authorized deal records were returned for this view.
      </div>
    );
  }

  const sorted = [...deals].sort((a, b) => a.name.localeCompare(b.name));
  const unstage = deals.filter(
    (entity) => metadataText(entity, "stage", "deal_stage", "dealStage") === null
  ).length;
  const unprobable = deals.filter(
    (entity) => metadataNumber(entity, "probability", "win_probability") === null
  ).length;
  const unowned = deals.filter(
    (entity) =>
      metadataText(entity, "owner", "owner_name", "ownerName", "assigned_to") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={deals.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Deal truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{deals.length}</span> authorized{" "}
            {deals.length === 1 ? "deal" : "deals"}
            {unstage > 0 && ` · ${unstage} without a stage`}
            {unprobable > 0 && ` · ${unprobable} without probability`}
            {unowned > 0 && ` · ${unowned} without an owner`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Deal</th>
            <th className="pb-2 font-medium">Stage</th>
            <th className="pb-2 font-medium">Amount</th>
            <th className="pb-2 font-medium">Probability</th>
            <th className="pb-2 font-medium">Owner</th>
            <th className="pb-2 font-medium">Close</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const stage = metadataText(entity, "stage", "deal_stage", "dealStage");
            const probability = metadataNumber(entity, "probability", "win_probability");
            const closeDate = metadataDate(entity, "close_date", "closeDate", "expected_close");
            const account = metadataText(entity, "account_name", "accountName", "account");
            const contact = metadataText(entity, "contact_name", "contactName", "contact");
            return (
              <tr key={entity.id} className="border-b last:border-0">
                <td className="py-2 pr-2 font-medium">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="text-[10px] font-normal text-muted-foreground">
                    {account ?? contact ?? NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2">
                  {stage ? (
                    <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {stage}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{NOT_AVAILABLE}</span>
                  )}
                </td>
                <td className="py-2 pr-2 font-mono">
                  {formatEntityCurrency(entity, "amount", "deal_amount", "value", "arr")}
                </td>
                <td className="py-2 pr-2 font-mono">
                  {probability !== null ? `${probability}%` : NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "owner", "owner_name", "ownerName", "assigned_to") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {closeDate ? formatShortDate(closeDate) : NOT_AVAILABLE}
                </td>
                <td className="py-2">
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="Deals continuity"
        entities={deals}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
