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

export interface BrandstoreCampaignsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Campaign records render grouped by authorized status — channel, budget,
// leads, and pipeline are independent authorized fields. No campaign is
// ranked or scored by this surface.
export function BrandstoreCampaignsAdapter(props: BrandstoreCampaignsAdapterProps) {
  const campaigns = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "campaign"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty brand campaigns"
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
        aria-label="Brand campaigns unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only campaign records for this view.
      </div>
    );
  }

  const withoutStatus = campaigns.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;
  const byStatus = new Map<string, typeof campaigns>();
  for (const entity of campaigns) {
    const status = entity.status ?? metadataText(entity, "status") ?? "unspecified";
    const group = byStatus.get(status) ?? [];
    group.push(entity);
    byStatus.set(status, group);
  }

  return (
    <div className="space-y-4" data-authorized-record-count={campaigns.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Brand campaign truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{campaigns.length}</span> authorized{" "}
            {campaigns.length === 1 ? "campaign" : "campaigns"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      {[...byStatus.entries()].map(([status, group]) => (
        <section key={status} aria-label={`Status: ${status}`} className="space-y-2">
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            {status.replace(/_/g, " ")} · {group.length}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.map((entity) => {
              const leads = metadataNumber(entity, "leads_generated", "leads");
              return (
                <article key={entity.id} className="rounded-lg border p-3">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="w-full text-left font-medium focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="mt-1 text-xs capitalize">
                    {metadataText(entity, "channel")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </p>
                  <p className="mt-1 font-mono text-xs">
                    {formatEntityCurrency(entity, "budget")}
                    {leads !== null ? ` · ${leads.toLocaleString()} leads` : ""}
                  </p>
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <ContinuityRail
        label="Brand campaigns continuity"
        entities={campaigns}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
