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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface ProjectsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "Unspecified";

function projectStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status", "project_status");
}

function isTerminalStatus(status: string | null): boolean {
  if (status === null) return false;
  const normalized = status.toLowerCase();
  return normalized === "completed" || normalized === "done" || normalized === "cancelled";
}

export function ProjectsAdapter(props: ProjectsAdapterProps) {
  const projects = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "project"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty projects" className="rounded-lg border p-4 text-sm">
        No authorized projects were returned for this view.
      </div>
    );
  }
  if (projects.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Projects unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only project records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of projects) {
    const status = projectStatus(entity) ?? UNSPECIFIED;
    groups.set(status, [...(groups.get(status) ?? []), entity]);
  }
  const groupNames = [...groups.keys()].sort((a, b) => {
    if (a === UNSPECIFIED) return 1;
    if (b === UNSPECIFIED) return -1;
    return a.localeCompare(b);
  });
  const unspecified = groups.get(UNSPECIFIED)?.length ?? 0;

  return (
    <div className="space-y-4" data-authorized-record-count={projects.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Project truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{projects.length}</span> authorized{" "}
            {projects.length === 1 ? "project" : "projects"} ·{" "}
            <span className="font-mono font-semibold">{groups.size}</span>{" "}
            {groups.size === 1 ? "status" : "statuses"}
            {unspecified > 0 && ` · ${unspecified} without a status`}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {groupNames.map((status) => {
          const records = groups.get(status) ?? [];
          return (
            <section
              key={status}
              aria-label={`Status: ${status}`}
              className="rounded-lg border p-3"
            >
              <h3 className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                <span className="capitalize">{status}</span>
                <span className="font-mono">{records.length}</span>
              </h3>
              <ul className="space-y-2">
                {[...records]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((entity) => {
                    const objective = metadataText(entity, "objective", "goal");
                    const account = metadataText(
                      entity,
                      "account_name",
                      "accountName",
                      "account"
                    );
                    const owner =
                      metadataText(entity, "owner_name", "ownerName", "owner") ??
                      metadataText(entity, "owner.name");
                    const progress = metadataNumber(entity, "progress", "percent_complete");
                    const priority = metadataText(entity, "priority");
                    const start = metadataDate(entity, "start_date", "startDate", "start");
                    const due = metadataDate(entity, "due_date", "dueDate", "target_date");
                    const taskCount = metadataNumber(entity, "task_count", "taskCount");
                    const completedTasks = metadataNumber(
                      entity,
                      "completed_tasks",
                      "completedTasks"
                    );
                    const tags = metadataList(entity, "tags") ?? [];
                    const entityStatus = projectStatus(entity);
                    const pastDue =
                      due !== null &&
                      due.getTime() < props.now.getTime() &&
                      entityStatus !== null &&
                      !isTerminalStatus(entityStatus);
                    const signals = signalsForEntity(entity, props.signals);
                    return (
                      <li key={entity.id} className="rounded-md border bg-card p-2">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            aria-label={`Select ${entity.name}`}
                            aria-pressed={props.selectedId === entity.id}
                            className="text-left text-sm font-medium focus-visible:ring-2"
                            onClick={() => props.onSelect(entity.id)}
                          >
                            {entity.name}
                          </button>
                          {priority && (
                            <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium capitalize">
                              {priority}
                            </span>
                          )}
                        </div>
                        {objective && (
                          <p className="mt-0.5 text-xs text-muted-foreground">{objective}</p>
                        )}
                        <p className="mt-1 text-xs text-muted-foreground">
                          {account ?? NOT_AVAILABLE}
                          {" · "}
                          {owner ?? NOT_AVAILABLE}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {start ? formatShortDate(start) : NOT_AVAILABLE}
                          {" → "}
                          {due ? formatShortDate(due) : NOT_AVAILABLE}
                          {pastDue ? " (past due)" : ""}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs">
                          {progress !== null && (
                            <span className="font-mono">{progress}%</span>
                          )}
                          {taskCount !== null && completedTasks !== null && (
                            <span className="text-muted-foreground">
                              {completedTasks}/{taskCount} tasks
                            </span>
                          )}
                          {taskCount !== null && completedTasks === null && (
                            <span className="text-muted-foreground">
                              {taskCount} {taskCount === 1 ? "task" : "tasks"}
                            </span>
                          )}
                        </div>
                        {tags.length > 0 && (
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            {tags.join(" · ")}
                          </p>
                        )}
                        <div className="mt-1">
                          <SignalPill signals={signals} />
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </section>
          );
        })}
      </div>

      <ContinuityRail
        label="Projects continuity"
        entities={projects}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
