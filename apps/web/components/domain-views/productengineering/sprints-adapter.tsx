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

export interface SprintsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "unspecified";

// Sprint records group by authorized status only. Committed and completed
// points render as independent authorized fields — completion rate and
// velocity are never recomputed from them, and no sprint-health verdict is
// inferred.
export function SprintsAdapter(props: SprintsAdapterProps) {
  const sprints = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "sprint"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty sprints" className="rounded-lg border p-4 text-sm">
        No authorized sprint records were returned for this view.
      </div>
    );
  }
  if (sprints.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Sprints unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only sprint records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of sprints) {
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
    <div className="space-y-4" data-authorized-record-count={sprints.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Sprint truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{sprints.length}</span> authorized{" "}
            {sprints.length === 1 ? "sprint" : "sprints"} across{" "}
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
                const start = metadataDate(entity, "start_date", "startDate", "starts_at");
                const end = metadataDate(entity, "end_date", "endDate", "ends_at");
                const committed = metadataNumber(entity, "committed_points", "committedPoints");
                const completed = metadataNumber(
                  entity,
                  "completed_points",
                  "completedPoints",
                  "velocity"
                );
                const goal = metadataText(entity, "goal", "sprint_goal", "sprintGoal");
                return (
                  <article key={entity.id} className="rounded-md border p-3 text-sm">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {metadataText(entity, "sprint_name", "sprintName") ?? entity.name}
                    </button>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {start !== null ? formatShortDate(start) : NOT_AVAILABLE}
                      {" → "}
                      {end !== null ? formatShortDate(end) : NOT_AVAILABLE}
                    </div>
                    {goal !== null && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{goal}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        Committed:{" "}
                        <span className="font-mono">
                          {committed !== null ? committed : NOT_AVAILABLE}
                        </span>
                      </span>
                      <span>
                        Completed:{" "}
                        <span className="font-mono">
                          {completed !== null ? completed : NOT_AVAILABLE}
                        </span>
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
        label="Sprints continuity"
        entities={sprints}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
