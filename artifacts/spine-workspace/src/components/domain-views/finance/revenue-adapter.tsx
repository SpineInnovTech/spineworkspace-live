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

export interface RevenueAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Revenue metric records render verbatim — period, amount, change, and
// stream are independent authorized fields. Period-over-period change
// renders only when the record carries an authorized change figure; it is
// never recomputed from adjacent rows, and no MRR/ARR/growth roll-up is
// fabricated from partial records.
export function RevenueAdapter(props: RevenueAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "revenue_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty revenue" className="rounded-lg border p-4 text-sm">
        No authorized revenue metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Revenue unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only revenue metric records for this view.
      </div>
    );
  }

  const withoutAmount = metrics.filter(
    (entity) => metadataNumber(entity, "amount", "value", "metric_value") === null
  ).length;
  const withoutPeriod = metrics.filter(
    (entity) => metadataText(entity, "period", "month", "time_period") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Revenue truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "revenue record" : "revenue records"}
            {withoutAmount > 0 ? ` · ${withoutAmount} without an amount` : ""}
            {withoutPeriod > 0 ? ` · ${withoutPeriod} without a period` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Period</th>
              <th className="p-3">Stream</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Change</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const change = metadataNumber(entity, "change", "change_percent", "delta", "growth");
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
                      {metadataText(entity, "period", "month", "time_period") ?? entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "stream", "category", "revenue_stream") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "amount", "value", "metric_value")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {change !== null ? `${change > 0 ? "+" : ""}${change}%` : NOT_AVAILABLE}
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
        label="Revenue continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
