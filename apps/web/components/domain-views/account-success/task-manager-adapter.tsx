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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface TaskManagerAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Ordering follows the donor's verbatim priority ladder. A task without an
// authorized priority sorts last — priority is never inferred from status,
// due date, or linkage.
const PRIORITY_RANK: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function priorityOf(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "priority")?.toLowerCase() ?? null;
}

function statusOf(entity: AuthorizedSpineEntity): string | null {
  return (entity.status ?? metadataText(entity, "status"))?.toLowerCase() ?? null;
}

export function TaskManagerAdapter(props: TaskManagerAdapterProps) {
  const tasks = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "task");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty task manager" className="rounded-lg border p-4 text-sm">
        No authorized tasks were returned for this view.
      </div>
    );
  }
  if (tasks.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Task manager unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only task records for this view.
      </div>
    );
  }

  const ordered = [...tasks].sort((a, b) => {
    const rankA = PRIORITY_RANK[priorityOf(a) ?? ""] ?? 4;
    const rankB = PRIORITY_RANK[priorityOf(b) ?? ""] ?? 4;
    return rankA - rankB || a.name.localeCompare(b.name);
  });
  const criticalCount = tasks.filter((entity) => priorityOf(entity) === "critical").length;
  const overdueCount = tasks.filter((entity) => statusOf(entity) === "overdue").length;
  const noPriority = tasks.filter((entity) => priorityOf(entity) === null).length;
  const noStatus = tasks.filter((entity) => statusOf(entity) === null).length;
  const linked = tasks.filter(
    (entity) =>
      metadataText(
        entity,
        "linked_risk",
        "linkedRisk",
        "linked_initiative",
        "linkedInitiative",
        "linked_objective",
        "linkedObjective",
        "linked_metric",
        "linkedMetric"
      ) !== null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={tasks.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Task manager</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{tasks.length}</span> authorized{" "}
            {tasks.length === 1 ? "task" : "tasks"} ·{" "}
            <span className="font-mono font-semibold">{criticalCount}</span> critical ·{" "}
            <span className="font-mono font-semibold">{overdueCount}</span> overdue ·{" "}
            <span className="font-mono font-semibold">{linked}</span> with linkage
            {noStatus > 0 ? ` · ${noStatus} without a status` : ""}
            {noPriority > 0 ? ` · ${noPriority} unprioritized` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Task</th>
              <th className="p-3">Status</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Account</th>
              <th className="p-3">Due</th>
              <th className="p-3">Linkage</th>
              <th className="p-3">Source</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ordered.map((entity) => {
              const linkage = [
                metadataText(entity, "linked_risk", "linkedRisk"),
                metadataText(entity, "linked_initiative", "linkedInitiative"),
                metadataText(entity, "linked_objective", "linkedObjective"),
                metadataText(entity, "linked_metric", "linkedMetric"),
              ].filter((value): value is string => value !== null);
              const due = metadataDate(entity, "due_date", "dueDate");
              const source =
                metadataText(entity, "source") ??
                metadataText(entity, "external_task_id", "externalTaskId");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">{statusOf(entity) ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">{priorityOf(entity) ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "assignee", "assigned_to") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "account", "account_name", "accountName") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(due) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {linkage.length > 0 ? linkage.join(" · ") : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{source ?? NOT_AVAILABLE}</td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Task manager continuity"
        entities={tasks}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
