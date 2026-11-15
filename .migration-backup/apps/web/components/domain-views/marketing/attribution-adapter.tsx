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

export interface AttributionAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Attribution metric records render verbatim — revenue, first-touch,
// last-touch, and multi-touch values are independent authorized model
// outputs shown side by side. No attribution model is privileged into a
// headline figure, no conversion totals are recomputed across models, and
// a missing model column is disclosed rather than assumed zero.
export function AttributionAdapter(props: AttributionAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "attribution_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty attribution" className="rounded-lg border p-4 text-sm">
        No authorized attribution metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Attribution unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only attribution metric records for this view.
      </div>
    );
  }

  const noChannel = metrics.filter(
    (entity) => metadataText(entity, "channel", "source", "medium") === null
  ).length;
  const noModelEvidence = metrics.filter(
    (entity) =>
      metadataNumber(entity, "first_touch", "firstTouch") === null &&
      metadataNumber(entity, "last_touch", "lastTouch") === null &&
      metadataNumber(entity, "multi_touch", "multiTouch") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Attribution truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "attribution record" : "attribution records"}
            {noChannel > 0 ? ` · ${noChannel} without a channel` : ""}
            {noModelEvidence > 0 ? ` · ${noModelEvidence} without any authorized model value` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Channel</th>
              <th className="p-3">Revenue</th>
              <th className="p-3">First touch</th>
              <th className="p-3">Last touch</th>
              <th className="p-3">Multi-touch</th>
              <th className="p-3">ROI</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const first = metadataNumber(entity, "first_touch", "firstTouch");
              const last = metadataNumber(entity, "last_touch", "lastTouch");
              const multi = metadataNumber(entity, "multi_touch", "multiTouch");
              const roi = metadataNumber(entity, "roi", "return_on_investment");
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
                      {metadataText(entity, "channel", "source", "medium") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "revenue", "attributed_revenue")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {first !== null ? first.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {last !== null ? last.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {multi !== null ? multi.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {roi !== null ? `${roi}x` : NOT_AVAILABLE}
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
        label="Attribution continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
