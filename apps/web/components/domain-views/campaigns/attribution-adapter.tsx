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

export interface CampaignsAttributionAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Attribution records render verbatim — channel, revenue, first-touch,
// last-touch, and ROI are independent authorized fields. No model output is
// privileged, ROI is never recomputed, and missing columns are disclosed
// rather than zeroed.
export function CampaignsAttributionAdapter(props: CampaignsAttributionAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "attribution_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty attribution" className="rounded-lg border p-4 text-sm">
        No authorized attribution records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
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

  const withoutChannel = records.filter(
    (entity) => metadataText(entity, "channel", "source") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Attribution evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "record" : "records"}
            {withoutChannel > 0 ? ` · ${withoutChannel} without a channel` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Record</th>
              <th className="p-3">Channel</th>
              <th className="p-3">Revenue</th>
              <th className="p-3">First touch</th>
              <th className="p-3">Last touch</th>
              <th className="p-3">ROI</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const firstTouch = metadataNumber(entity, "first_touch", "firstTouch");
              const lastTouch = metadataNumber(entity, "last_touch", "lastTouch");
              const roi = metadataNumber(entity, "roi", "roi_percent");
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
                    {metadataText(entity, "channel", "source")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "revenue", "attributed_revenue")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {firstTouch !== null ? firstTouch.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {lastTouch !== null ? lastTouch.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {roi !== null ? `${roi}%` : NOT_AVAILABLE}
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
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
