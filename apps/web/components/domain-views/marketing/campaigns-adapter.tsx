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

export interface CampaignsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "unspecified";

function campaignStatus(entity: AuthorizedSpineEntity): string | null {
  return (entity.status ?? metadataText(entity, "status"))?.toLowerCase() ?? null;
}

// Campaign records group by verbatim authorized status — a missing status is
// its own disclosed bucket, never assigned. Budget, leads, pipeline, and
// progress are independent authorized fields; progress is never derived from
// dates or spend, and pipeline value is never called revenue.
export function CampaignsAdapter(props: CampaignsAdapterProps) {
  const campaigns = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "campaign"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty campaigns" className="rounded-lg border p-4 text-sm">
        No authorized campaigns were returned for this view.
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
    const status = campaignStatus(entity) ?? UNSPECIFIED;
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
                <span className="text-xs font-semibold capitalize">{status}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {records.length}
                </span>
              </div>
              {records.map((entity) => {
                const start = metadataDate(entity, "start_date", "startDate");
                const end = metadataDate(entity, "end_date", "endDate");
                const leads = metadataNumber(entity, "leads_generated", "leadsGenerated");
                const pipeline = metadataNumber(
                  entity,
                  "pipeline_generated",
                  "pipelineGenerated",
                  "pipeline_value",
                  "pipelineValue"
                );
                const progress = metadataNumber(entity, "progress", "progress_percent");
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
                    <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
                      <div className="flex justify-between">
                        <dt>Channel</dt>
                        <dd>{metadataText(entity, "channel") ?? NOT_AVAILABLE}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Window</dt>
                        <dd>
                          {start !== null ? formatShortDate(start) : NOT_AVAILABLE}
                          {" → "}
                          {end !== null ? formatShortDate(end) : NOT_AVAILABLE}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Budget</dt>
                        <dd className="font-mono">
                          {formatEntityCurrency(entity, "budget", "budget_usd", "budgetUsd")}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Leads</dt>
                        <dd className="font-mono">
                          {leads !== null ? leads.toLocaleString() : NOT_AVAILABLE}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Pipeline</dt>
                        <dd className="font-mono">
                          {pipeline !== null ? `$${pipeline.toLocaleString()}` : NOT_AVAILABLE}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>Progress</dt>
                        <dd className="font-mono">
                          {progress !== null ? `${progress}%` : NOT_AVAILABLE}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-2">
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
