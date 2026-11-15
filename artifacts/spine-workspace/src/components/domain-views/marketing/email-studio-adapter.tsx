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
  formatShortDate,
  metadataDate,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface EmailStudioAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Email campaign records render as a canvas of evidence cards — sent, opens,
// clicks, and bounces are independent authorized counts. Open/click/bounce
// rates are never recomputed from the raw counts, and campaign performance is
// never summarized into a health verdict.
export function EmailStudioAdapter(props: EmailStudioAdapterProps) {
  const campaigns = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "email_campaign"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty email studio" className="rounded-lg border p-4 text-sm">
        No authorized email campaigns were returned for this view.
      </div>
    );
  }
  if (campaigns.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Email studio unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only email campaign records for this view.
      </div>
    );
  }

  const unsent = campaigns.filter(
    (entity) => metadataNumber(entity, "sent", "sent_count", "emails_sent") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={campaigns.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Email studio truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{campaigns.length}</span> authorized{" "}
            {campaigns.length === 1 ? "campaign" : "campaigns"}
            {unsent > 0 ? ` · ${unsent} without a sent count` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {campaigns.map((entity) => {
          const sent = metadataNumber(entity, "sent", "sent_count", "emails_sent");
          const opens = metadataNumber(entity, "opens", "open_count");
          const clicks = metadataNumber(entity, "clicks", "click_count");
          const bounces = metadataNumber(entity, "bounces", "bounce_count");
          const date = metadataDate(entity, "date", "sent_date", "send_date");
          const selected = props.selectedId === entity.id;
          return (
            <article
              key={entity.id}
              aria-label={`Email campaign ${entity.name}`}
              className={`rounded-lg border p-4 ${selected ? "ring-2 ring-primary" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={selected}
                    className="text-left font-medium focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {metadataText(entity, "type", "campaign_type") ?? NOT_AVAILABLE}
                    {" · "}
                    <span className="capitalize">
                      {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
                    </span>
                    {date !== null ? ` · ${formatShortDate(date)}` : ""}
                  </p>
                </div>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded border p-2">
                  <dt className="text-[10px] uppercase text-muted-foreground">Sent</dt>
                  <dd className="mt-0.5 font-mono text-sm">
                    {sent !== null ? sent.toLocaleString() : NOT_AVAILABLE}
                  </dd>
                </div>
                <div className="rounded border p-2">
                  <dt className="text-[10px] uppercase text-muted-foreground">Opens</dt>
                  <dd className="mt-0.5 font-mono text-sm">
                    {opens !== null ? opens.toLocaleString() : NOT_AVAILABLE}
                  </dd>
                </div>
                <div className="rounded border p-2">
                  <dt className="text-[10px] uppercase text-muted-foreground">Clicks</dt>
                  <dd className="mt-0.5 font-mono text-sm">
                    {clicks !== null ? clicks.toLocaleString() : NOT_AVAILABLE}
                  </dd>
                </div>
                <div className="rounded border p-2">
                  <dt className="text-[10px] uppercase text-muted-foreground">Bounces</dt>
                  <dd className="mt-0.5 font-mono text-sm">
                    {bounces !== null ? bounces.toLocaleString() : NOT_AVAILABLE}
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Email studio continuity"
        entities={campaigns}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
