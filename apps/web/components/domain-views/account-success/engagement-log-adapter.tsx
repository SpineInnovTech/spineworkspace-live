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
  metadataList,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface EngagementLogAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const SENTIMENT_TONE: Record<string, string> = {
  "very positive": "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
  positive: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
  neutral: "bg-muted text-muted-foreground border-border",
  negative: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  concerning: "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400",
};

function engagementDate(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(
    entity,
    "engagement_date",
    "engagementDate",
    "occurred_at",
    "occurredAt",
    "timestamp",
    "date"
  );
}

function formatDateTime(date: Date): string {
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function sentimentTone(sentiment: string): string {
  return SENTIMENT_TONE[sentiment.toLowerCase()] ?? SENTIMENT_TONE.neutral!;
}

export function EngagementLogAdapter(props: EngagementLogAdapterProps) {
  const engagements = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "engagement"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty Engagement Log"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized engagements were returned for this view.
      </div>
    );
  }
  if (engagements.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Engagement Log unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only engagement records for this view.
      </div>
    );
  }

  const sorted = [...engagements].sort((a, b) => {
    const da = engagementDate(a);
    const db = engagementDate(b);
    if (da === null && db === null) return a.name.localeCompare(b.name);
    if (da === null) return 1;
    if (db === null) return -1;
    return db.getTime() - da.getTime();
  });
  const undated = sorted.filter((entity) => engagementDate(entity) === null).length;

  return (
    <div className="space-y-4" data-authorized-record-count={engagements.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Engagement truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{engagements.length}</span> authorized{" "}
            {engagements.length === 1 ? "engagement" : "engagements"}
            {undated > 0 && ` · ${undated} without a timestamp`}
          </p>
        </div>
      </div>

      <ol className="space-y-3">
        {sorted.map((entity) => {
          const occurred = engagementDate(entity);
          const channel = metadataText(
            entity,
            "engagement_type",
            "engagementType",
            "channel",
            "source"
          );
          const account = metadataText(entity, "account_name", "accountName");
          const contact = metadataText(entity, "contact_name", "contactName", "primary_contact");
          const sentiment = metadataText(entity, "sentiment");
          const team = metadataList(
            entity,
            "attendees_team",
            "attendeesTeam",
            "attendeesMuleSoft",
            "attendees_mulesoft"
          );
          const customer = metadataList(entity, "attendees_customer", "attendeesCustomer");
          const topics = metadataList(entity, "topics", "topics_discussed", "topicsDiscussed");
          const actions = metadataList(entity, "action_items", "actionItems");
          const next = metadataDate(entity, "next_engagement_date", "nextEngagementDate");
          return (
            <li key={entity.id}>
              <article className="rounded-lg border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <p className="text-xs text-muted-foreground">
                      {[account, contact].filter(Boolean).join(" · ") || NOT_AVAILABLE}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {sentiment && (
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${sentimentTone(sentiment)}`}
                      >
                        {sentiment}
                      </span>
                    )}
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </div>
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {channel ?? NOT_AVAILABLE}
                  </span>
                  {" · "}
                  {occurred ? (
                    <time dateTime={occurred.toISOString()}>{formatDateTime(occurred)}</time>
                  ) : (
                    NOT_AVAILABLE
                  )}
                </p>

                {(team || customer) && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {team && `Team: ${team.join(", ")}`}
                    {team && customer && " · "}
                    {customer && `Customer: ${customer.join(", ")}`}
                  </p>
                )}

                {topics && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded bg-secondary px-2 py-0.5 text-[10px] font-medium"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}

                {(actions || next) && (
                  <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2 text-[10px] text-muted-foreground">
                    <span>
                      {actions
                        ? `${actions.length} action ${actions.length === 1 ? "item" : "items"}`
                        : "No action items recorded"}
                    </span>
                    {next && <span>Next: {formatShortDate(next)}</span>}
                  </div>
                )}
              </article>
            </li>
          );
        })}
      </ol>

      <ContinuityRail
        label="Engagement log continuity"
        entities={engagements}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
