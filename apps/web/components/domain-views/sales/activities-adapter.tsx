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
  metadataDate,
  metadataText,
  formatShortDate,
  signalsForEntity,
} from "./shared";

export interface SalesActivitiesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/activities — feed / activity
 *
 * Chronological evidence surface: type, subject, actor/owner,
 * account/deal/contact linkage, timestamp, source, and explicit
 * outcome/status fields — all verbatim. Frequency is never engagement
 * health, type is never business outcome, and recent activity is never
 * deal momentum. Undated records are disclosed and sorted last, never
 * assigned a timestamp.
 *
 * Fail-closed: any record whose entity type is not `activity` renders the
 * unavailable state.
 */
export function SalesActivitiesAdapter(props: SalesActivitiesAdapterProps) {
  const activities = props.entities;

  if (activities.some((entity) => entity.entity_type.toLowerCase() !== "activity")) {
    return (
      <div
        role="status"
        aria-label="Activities unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div role="status" aria-label="Empty activities" className="rounded-lg border p-4 text-sm">
        No authorized activity records were returned for this view.
      </div>
    );
  }

  const dateOf = (entity: AuthorizedSpineEntity) =>
    metadataDate(entity, "occurred_at", "occurredAt", "date", "timestamp", "activity_date");

  const dated = activities.filter((entity) => dateOf(entity) !== null);
  const undated = activities.filter((entity) => dateOf(entity) === null);
  const sorted = [
    ...[...dated].sort((a, b) => dateOf(b)!.getTime() - dateOf(a)!.getTime()),
    ...undated,
  ];

  const noOutcome = activities.filter(
    (entity) => (entity.status ?? metadataText(entity, "status", "outcome", "result")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={activities.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Activity truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{activities.length}</span> authorized{" "}
            {activities.length === 1 ? "activity" : "activities"}
            {undated.length > 0 && ` · ${undated.length} without a timestamp`}
            {noOutcome > 0 && ` · ${noOutcome} without an outcome`}
          </p>
        </div>
      </div>

      <ul className="space-y-2">
        {sorted.map((entity) => {
          const type = metadataText(entity, "type", "activity_type", "activityType", "kind");
          const subject = metadataText(entity, "subject", "summary", "title") ?? entity.name;
          const owner = metadataText(
            entity,
            "owner",
            "owner_name",
            "ownerName",
            "actor",
            "actor_name",
            "created_by"
          );
          const linkage =
            metadataText(entity, "account_name", "accountName", "account") ??
            metadataText(entity, "deal_name", "dealName", "deal") ??
            metadataText(entity, "contact_name", "contactName", "contact");
          const outcome = entity.status ?? metadataText(entity, "status", "outcome", "result");
          const source = metadataText(entity, "source", "origin", "source_tool", "channel");
          const when = dateOf(entity);
          return (
            <li key={entity.id} className="flex items-start gap-3 rounded-lg border p-3">
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  aria-label={`Select ${entity.name}`}
                  aria-pressed={props.selectedId === entity.id}
                  className="text-left text-sm font-medium focus-visible:ring-2"
                  onClick={() => props.onSelect(entity.id)}
                >
                  {subject}
                </button>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-muted-foreground">
                  {type && (
                    <span className="inline-block rounded-full border px-1.5 py-0.5 font-semibold uppercase tracking-wider">
                      {type}
                    </span>
                  )}
                  <span>{owner ?? NOT_AVAILABLE}</span>
                  <span>·</span>
                  <span>{linkage ?? NOT_AVAILABLE}</span>
                  {source && (
                    <>
                      <span>·</span>
                      <span>via {source}</span>
                    </>
                  )}
                  {outcome && (
                    <>
                      <span>·</span>
                      <span className="capitalize">{outcome}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs text-muted-foreground">
                  {when ? formatShortDate(when) : NOT_AVAILABLE}
                </span>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
            </li>
          );
        })}
      </ul>

      <ContinuityRail
        label="Activities continuity"
        entities={activities}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
