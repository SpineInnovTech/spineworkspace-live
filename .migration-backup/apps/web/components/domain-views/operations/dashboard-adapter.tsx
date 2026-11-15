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

export interface OperationsDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Project records render verbatim — status, progress, owner, and dates are
// independent authorized fields. The donor computed an active-project count
// and average utilization; this adapter never reproduces either derivation.
export function OperationsDashboardAdapter(props: OperationsDashboardAdapterProps) {
  const projects = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "project"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty operations dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized project records were returned for this view.
      </div>
    );
  }
  if (projects.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Operations dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only project records for this view.
      </div>
    );
  }

  const withoutStatus = projects.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={projects.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Operations truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{projects.length}</span> authorized{" "}
            {projects.length === 1 ? "project" : "projects"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((entity) => {
          const progress = metadataNumber(entity, "progress_percent", "progress");
          const due = metadataDate(entity, "due_date", "target_date", "end_date");
          return (
            <article key={entity.id} className="rounded-lg border p-4">
              <button
                type="button"
                aria-label={`Select ${entity.name}`}
                aria-pressed={props.selectedId === entity.id}
                className="w-full text-left font-medium focus-visible:ring-2"
                onClick={() => props.onSelect(entity.id)}
              >
                {entity.name}
              </button>
              <div className="mt-1 text-xs text-muted-foreground">
                {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                  NOT_AVAILABLE}
                {" · "}
                {metadataText(entity, "owner", "owner_name", "team") ?? NOT_AVAILABLE}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">
                  {progress !== null ? `${progress}%` : NOT_AVAILABLE}
                </span>
                <span>{due !== null ? formatShortDate(due) : NOT_AVAILABLE}</span>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Operations continuity"
        entities={projects}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
