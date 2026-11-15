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

export interface TasTasksAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Task records render title, status, priority, assignee, account, and due
// date verbatim. Overdue is never re-derived from the due date — the donor's
// grouping vocabulary discloses authorized fields, not computed lateness.
export function TasTasksAdapter(props: TasTasksAdapterProps) {
  const tasks = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "task");
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty technical tasks"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized task records were returned for this view.
      </div>
    );
  }
  if (tasks.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Technical tasks unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only task records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={tasks.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Task evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{tasks.length}</span> authorized{" "}
            {tasks.length === 1 ? "task" : "tasks"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Task</th>
              <th className="p-3">Status</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Assignee</th>
              <th className="p-3">Account</th>
              <th className="p-3">Due</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tasks.map((entity) => {
              const title = metadataText(entity, "title") ?? entity.name;
              const priority = metadataText(entity, "priority");
              const assignee = metadataText(entity, "assignee", "assignee_name");
              const account = metadataText(entity, "account", "account_name");
              const due = metadataDate(entity, "due_date", "dueDate");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${title}`}
                      aria-pressed={props.selectedId === entity.id}
                      onClick={() => props.onSelect(entity.id)}
                      className="w-full text-left font-medium focus-visible:ring-2"
                    >
                      {title}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">{priority ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{assignee ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{account ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{due ? formatShortDate(due) : NOT_AVAILABLE}</td>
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
        label="Tasks continuity"
        entities={tasks}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
