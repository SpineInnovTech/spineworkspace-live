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

export interface OperationsProjectsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Project records render verbatim — status, progress, owner, and due date
// are independent authorized fields. No active/on-track/late classification
// is derived from status or dates.
export function OperationsProjectsAdapter(props: OperationsProjectsAdapterProps) {
  const projects = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "project"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty projects" className="rounded-lg border p-4 text-sm">
        No authorized project records were returned for this view.
      </div>
    );
  }
  if (projects.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Projects unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only project records for this view.
      </div>
    );
  }

  const withoutOwner = projects.filter(
    (entity) => metadataText(entity, "owner", "owner_name", "team") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={projects.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Project evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{projects.length}</span> authorized{" "}
            {projects.length === 1 ? "project" : "projects"}
            {withoutOwner > 0 ? ` · ${withoutOwner} without an owner` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Project</th>
              <th className="p-3">Status</th>
              <th className="p-3">Progress</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Due</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {projects.map((entity) => {
              const progress = metadataNumber(entity, "progress_percent", "progress");
              const due = metadataDate(entity, "due_date", "target_date", "end_date");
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
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {progress !== null ? `${progress}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "owner_name", "team") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(due) : NOT_AVAILABLE}
                  </td>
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
