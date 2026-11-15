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

export interface BookOfRecordsProjectsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Project records render name, progress, status, and owner verbatim.
// Progress is an authorized field — it is never converted into an at-risk
// derivation, and no project is ranked or scored.
export function BookOfRecordsProjectsAdapter(props: BookOfRecordsProjectsAdapterProps) {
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

  return (
    <div className="space-y-4" data-authorized-record-count={projects.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Project evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{projects.length}</span> authorized{" "}
            {projects.length === 1 ? "project" : "projects"}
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
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {projects.map((entity) => {
              const progress = metadataNumber(entity, "progress_percent", "progress");
              const owner = metadataText(entity, "owner", "owner_name");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      onClick={() => props.onSelect(entity.id)}
                      className="w-full text-left font-medium focus-visible:ring-2"
                    >
                      {entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
                  <td className="p-3 font-mono text-xs">
                    {progress === null ? NOT_AVAILABLE : `${progress}%`}
                  </td>
                  <td className="p-3 text-xs">{owner ?? NOT_AVAILABLE}</td>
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
