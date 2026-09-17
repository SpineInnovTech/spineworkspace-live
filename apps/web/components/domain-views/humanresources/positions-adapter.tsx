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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface HrPositionsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "unspecified";

// Position records group by their authorized status verbatim. Department,
// location, type, applicant count, and days open are independent authorized
// fields — no hiring velocity, time-to-fill verdict, or pipeline health is
// derived from them.
export function HrPositionsAdapter(props: HrPositionsAdapterProps) {
  const positions = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "position"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty positions" className="rounded-lg border p-4 text-sm">
        No authorized position records were returned for this view.
      </div>
    );
  }
  if (positions.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Positions unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only position records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of positions) {
    const status = (
      entity.status ?? metadataText(entity, "status", "state")
    )?.toLowerCase() ?? UNSPECIFIED;
    groups.set(status, [...(groups.get(status) ?? []), entity]);
  }
  const unspecified = groups.get(UNSPECIFIED)?.length ?? 0;
  const groupNames = [...groups.keys()].sort((a, b) =>
    a === UNSPECIFIED ? 1 : b === UNSPECIFIED ? -1 : a.localeCompare(b)
  );

  return (
    <div className="space-y-4" data-authorized-record-count={positions.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Position evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{positions.length}</span> authorized{" "}
            {positions.length === 1 ? "position" : "positions"} across{" "}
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
                const applicants = metadataNumber(entity, "applicants", "candidate_count");
                const daysOpen = metadataNumber(entity, "days_open", "daysOpen");
                return (
                  <article key={entity.id} className="rounded-md border p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        aria-label={`Select ${entity.name}`}
                        aria-pressed={props.selectedId === entity.id}
                        className="text-left font-medium focus-visible:ring-2"
                        onClick={() => props.onSelect(entity.id)}
                      >
                        {entity.name}
                      </button>
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {metadataText(entity, "department", "dept") ?? NOT_AVAILABLE}
                      {" · "}
                      {metadataText(entity, "location", "office") ?? NOT_AVAILABLE}
                      {" · "}
                      {metadataText(entity, "type", "employment_type") ?? NOT_AVAILABLE}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Applicants: {applicants !== null ? applicants : NOT_AVAILABLE}
                      {" · "}Days open: {daysOpen !== null ? daysOpen : NOT_AVAILABLE}
                    </p>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>

      <ContinuityRail
        label="Position continuity"
        entities={positions}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
