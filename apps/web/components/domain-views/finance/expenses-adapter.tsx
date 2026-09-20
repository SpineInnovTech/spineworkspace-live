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

export interface ExpensesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Expense records render verbatim — vendor, category, amount, date, and
// share are independent authorized fields. A share-of-total renders only
// when the record authorizes it, never recomputed from the row set, and no
// burn or runway figure is fabricated.
export function ExpensesAdapter(props: ExpensesAdapterProps) {
  const expenses = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "expense"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty expenses" className="rounded-lg border p-4 text-sm">
        No authorized expenses were returned for this view.
      </div>
    );
  }
  if (expenses.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Expenses unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only expense records for this view.
      </div>
    );
  }

  const withoutAmount = expenses.filter(
    (entity) => metadataNumber(entity, "amount", "value") === null
  ).length;
  const withoutCategory = expenses.filter(
    (entity) => metadataText(entity, "category", "expense_category") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={expenses.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Expense truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{expenses.length}</span> authorized{" "}
            {expenses.length === 1 ? "expense" : "expenses"}
            {withoutAmount > 0 ? ` · ${withoutAmount} without an amount` : ""}
            {withoutCategory > 0 ? ` · ${withoutCategory} without a category` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Expense</th>
              <th className="p-3">Category</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Share</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {expenses.map((entity) => {
              const share = metadataNumber(entity, "share", "percent", "percent_of_total");
              const date = metadataDate(entity, "date", "expense_date", "incurred_at");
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
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {metadataText(entity, "vendor", "vendor_name", "payee") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "category", "expense_category") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "amount", "value")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {share !== null ? `${share}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {date !== null ? formatShortDate(date) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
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
        label="Expenses continuity"
        entities={expenses}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
