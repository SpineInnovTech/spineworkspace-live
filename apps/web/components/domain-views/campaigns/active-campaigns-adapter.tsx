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

export interface CampaignsActiveAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "unspecified";

// Campaign records group by their authorized status only — channel, budget,
// leads, and pipeline render verbatim; records without a status land in an
// explicit unspecified column rather than being assigned one.
export function CampaignsActiveAdapter(props: CampaignsActiveAdapterProps) {
  const campaigns = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "campaign"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty campaigns" className="rounded-lg border p-4 text-sm">
        No authorized campaign records were returned for this view.
      </div>
    );
  }
  if (campaigns.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Campaigns unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only campaign records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of campaigns) {
    const status = (
      entity.status ?? metadataText(entity, "status", "campaign_status")
    )?.toLowerCase() ?? UNSPECIFIED;
    groups.set(status, [...(groups.get(status) ?? []), entity]);
  }
  const unspecified = groups.get(UNSPECIFIED)?.length ?? 0;
  const groupNames = [...groups.keys()].sort((a, b) =>
    a === UNSPECIFIED ? 1 : b === UNSPECIFIED ? -1 : a.localeCompare(b)
  );

  return (
    <div className="space-y-4" data-authorized-record-count={campaigns.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Campaign truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{campaigns.length}</span> authorized{" "}
            {campaigns.length === 1 ? "campaign" : "campaigns"} across{" "}
            <span className="font-mono font-semibold">{groups.size}</span>{" "}
            {groups.size === 1 ? "status" : "statuses"}
            {unspecified > 0 ? ` · ${unspecified} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groupNames.map((status) => {
          const records = groups.get(status) ?? [];
          return (
            <section
              key={status}
              aria-label={`Status: ${status}`}
              className="space-y-2 rounded-lg border p-3"
            >
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-xs font-semibold capitalize">
                  {status.replace(/_/g, " ")}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {records.length}
                </span>
              </div>
              {records.map((entity) => {
                const leads = metadataNumber(entity, "leads_generated", "leads");
                const pipeline = metadataNumber(entity, "pipeline_generated", "pipeline");
                return (
                  <article key={entity.id} className="rounded-md border p-3 text-sm">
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
                      {metadataText(entity, "channel", "campaign_channel") ?? NOT_AVAILABLE}
                      {" · "}
                      {formatEntityCurrency(entity, "budget", "campaign_budget")}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {leads !== null ? `${leads} leads` : NOT_AVAILABLE}
                        {" · "}
                        {pipeline !== null ? `${pipeline} pipeline` : NOT_AVAILABLE}
                      </span>
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </div>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>

      <ContinuityRail
        label="Campaigns continuity"
        entities={campaigns}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
