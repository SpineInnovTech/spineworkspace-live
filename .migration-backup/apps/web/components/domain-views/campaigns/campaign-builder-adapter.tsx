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

export interface CampaignsBuilderAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Campaign records render as an evidence canvas — status, channel, budget,
// dates, leads, and pipeline are independent authorized fields. No campaign
// assembly, scheduling, or launch action is performed by this surface.
export function CampaignsBuilderAdapter(props: CampaignsBuilderAdapterProps) {
  const campaigns = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "campaign"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty campaign builder"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized campaign records were returned for this view.
      </div>
    );
  }
  if (campaigns.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Campaign builder unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only campaign records for this view.
      </div>
    );
  }

  const withoutChannel = campaigns.filter(
    (entity) => metadataText(entity, "channel", "campaign_channel") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={campaigns.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Campaign canvas</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{campaigns.length}</span> authorized{" "}
            {campaigns.length === 1 ? "campaign" : "campaigns"}
            {withoutChannel > 0 ? ` · ${withoutChannel} without a channel` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {campaigns.map((entity) => {
          const start = metadataDate(entity, "start_date", "starts_at");
          const end = metadataDate(entity, "end_date", "ends_at");
          const progress = metadataNumber(entity, "progress", "progress_percent");
          return (
            <article key={entity.id} className="rounded-lg border p-4">
              <button
                type="button"
                aria-label={`Select ${entity.name}`}
                aria-pressed={props.selectedId === entity.id}
                className="w-full text-left font-medium focus-visible:ring-2"
                onClick={() => props.onSelect(entity.id)}
              >
                {entity.name}
              </button>
              <div className="mt-1 text-xs text-muted-foreground">
                {(entity.status ?? metadataText(entity, "status", "campaign_status"))?.replace(
                  /_/g,
                  " "
                ) ?? NOT_AVAILABLE}
                {" · "}
                {metadataText(entity, "channel", "campaign_channel") ?? NOT_AVAILABLE}
              </div>
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                <p>
                  {formatEntityCurrency(entity, "budget", "campaign_budget")}
                  {" · "}
                  {start !== null ? formatShortDate(start) : NOT_AVAILABLE}
                  {" → "}
                  {end !== null ? formatShortDate(end) : NOT_AVAILABLE}
                </p>
                <p className="font-mono">{progress !== null ? `${progress}%` : NOT_AVAILABLE}</p>
              </div>
              <div className="mt-2">
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Campaign builder continuity"
        entities={campaigns}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
