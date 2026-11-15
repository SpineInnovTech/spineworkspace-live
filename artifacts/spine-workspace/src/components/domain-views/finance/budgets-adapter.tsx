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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface BudgetsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Budget records render verbatim — team, allocated, spent, remaining, and
// utilization are independent authorized fields. Remaining is never
// recomputed as allocated − spent and utilization is never recomputed as
// spent ÷ allocated; both render only when the record authorizes them.
// No over/under-budget verdict is inferred.
export function BudgetsAdapter(props: BudgetsAdapterProps) {
  const budgets = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "budget");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty budgets" className="rounded-lg border p-4 text-sm">
        No authorized budgets were returned for this view.
      </div>
    );
  }
  if (budgets.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Budgets unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only budget records for this view.
      </div>
    );
  }

  const withoutAllocated = budgets.filter(
    (entity) => metadataNumber(entity, "allocated", "budget_allocated", "budgetAllocated") === null
  ).length;
  const withoutSpent = budgets.filter(
    (entity) => metadataNumber(entity, "spent", "actual_spent", "actualSpent") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={budgets.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Budget truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{budgets.length}</span> authorized{" "}
            {budgets.length === 1 ? "budget" : "budgets"}
            {withoutAllocated > 0 ? ` · ${withoutAllocated} without an allocated figure` : ""}
            {withoutSpent > 0 ? ` · ${withoutSpent} without a spent figure` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Budget</th>
              <th className="p-3">Allocated</th>
              <th className="p-3">Spent</th>
              <th className="p-3">Remaining</th>
              <th className="p-3">Utilization</th>
              <th className="p-3">Period</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {budgets.map((entity) => {
              const _remaining = metadataNumber(entity, "remaining", "remaining_budget");
              const utilization = metadataNumber(entity, "utilization", "utilization_percent");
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
                      {metadataText(entity, "team", "department", "owner") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(
                      entity,
                      "allocated",
                      "budget_allocated",
                      "budgetAllocated"
                    )}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "spent", "actual_spent", "actualSpent")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "remaining", "remaining_budget")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {utilization !== null ? `${utilization}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {metadataText(entity, "period", "time_period", "fiscal_period") ??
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
        label="Budgets continuity"
        entities={budgets}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
