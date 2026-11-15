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

export interface CampaignsEmailAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Email campaign records render verbatim — impressions, clicks, CTR,
// conversions, engagement, and cost are independent authorized fields.
// Rates are never recomputed from counts and no performance verdict is
// inferred.
export function CampaignsEmailAdapter(props: CampaignsEmailAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "email_campaign"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty email campaigns"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized email campaign records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Email campaigns unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only email campaign records for this view.
      </div>
    );
  }

  const withoutStatus = records.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Email evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "campaign" : "campaigns"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-200 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Campaign</th>
              <th className="p-3">Status</th>
              <th className="p-3">Impressions</th>
              <th className="p-3">Clicks</th>
              <th className="p-3">CTR</th>
              <th className="p-3">Conversions</th>
              <th className="p-3">Cost</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const impressions = metadataNumber(entity, "impressions");
              const clicks = metadataNumber(entity, "clicks");
              const ctr = metadataNumber(entity, "ctr", "click_through_rate");
              const conversions = metadataNumber(entity, "conversions");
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
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {impressions !== null ? impressions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {clicks !== null ? clicks.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {ctr !== null ? `${ctr}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {conversions !== null ? conversions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "cost", "spend")}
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
        label="Email continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
