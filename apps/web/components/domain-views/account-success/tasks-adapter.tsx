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

export interface TasksAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const TERMINAL_STATUSES = new Set(["done", "completed", "complete", "cancelled", "canceled"]);

function taskStatus(entity: AuthorizedSpineEntity): string | null {
  const meta = metadataText(entity, "status");
  return (entity.status ?? meta)?.toLowerCase() ?? null;
}

function assigneeName(entity: AuthorizedSpineEntity): string | null {
  const raw = entity.metadata?.assignee ?? entity.metadata?.owner ?? entity.metadata?.assigned_to;
  if (typeof raw === "string" && raw.trim().length > 0) return raw;
  if (raw && typeof raw === "object") {
    const name = (raw as Record<string, unknown>).name;
    if (typeof name === "string" && name.trim().length > 0) return name;
  }
  return null;
}

// Overdue is asserted only when a real authorized due date exists and the
// authorized status confirms the work is still open. A missing status means
// the completion state is unknown — the task is never marked overdue.
function isOverdue(entity: AuthorizedSpineEntity, now: Date): boolean {
  const due = metadataDate(entity, "due_date", "dueDate");
  const status = taskStatus(entity);
  return (
    due !== null &&
    due.getTime() < now.getTime() &&
    status !== null &&
    !TERMINAL_STATUSES.has(status)
  );
}

function isTerminal(entity: AuthorizedSpineEntity): boolean {
  const status = taskStatus(entity);
  return status !== null && TERMINAL_STATUSES.has(status);
}

export function TasksAdapter(props: TasksAdapterProps) {
  const tasks = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "task"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty tasks" className="rounded-lg border p-4 text-sm">
        No authorized tasks were returned for this view.
      </div>
    );
  }
  if (tasks.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Tasks unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only task records for this view.
      </div>
    );
  }

  const dueOf = (entity: AuthorizedSpineEntity) =>
    metadataDate(entity, "due_date", "dueDate")?.getTime() ?? null;
  const byDueAsc = (a: AuthorizedSpineEntity, b: AuthorizedSpineEntity) => {
    const da = dueOf(a);
    const db = dueOf(b);
    if (da === null && db === null) return a.name.localeCompare(b.name);
    if (da === null) return 1;
    if (db === null) return -1;
    return da - db || a.name.localeCompare(b.name);
  };
  const ordered = [
    ...tasks.filter((entity) => !isTerminal(entity)).sort(byDueAsc),
    ...tasks.filter(isTerminal).sort(byDueAsc),
  ];
  const overdueCount = ordered.filter((entity) => isOverdue(entity, props.now)).length;
  const undated = ordered.filter(
    (entity) => !isTerminal(entity) && dueOf(entity) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={tasks.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Execution truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{tasks.length}</span> authorized{" "}
            {tasks.length === 1 ? "task" : "tasks"} ·{" "}
            <span className="font-mono font-semibold">{overdueCount}</span> overdue
            {undated > 0 ? ` · ${undated} without a due date` : ""}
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
              <th className="p-3">Due</th>
              <th className="p-3">Context</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ordered.map((entity) => {
              const status = taskStatus(entity);
              const priority = metadataText(entity, "priority");
              const due = dueOf(entity);
              const overdue = isOverdue(entity, props.now);
              const context =
                metadataText(entity, "account_name", "accountName") ??
                metadataText(entity, "project_name", "projectName") ??
                metadataText(entity, "contact_name", "contactName");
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
                  <td className="p-3 text-xs capitalize">
                    {status ?? NOT_AVAILABLE}
                    {overdue ? (
                      <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-800">
                        Overdue
                      </span>
                    ) : null}
                  </td>
                  <td className="p-3 text-xs capitalize">{priority ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{assigneeName(entity) ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(new Date(due)) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">{context ?? NOT_AVAILABLE}</td>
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
