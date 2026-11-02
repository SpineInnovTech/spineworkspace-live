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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface FounderStrategicHubAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Strategic-objective records render name, statement, category, and status
// verbatim on a canvas of cards. No objective is scored, ranked, or rolled
// into a strategic-health verdict.
export function FounderStrategicHubAdapter(props: FounderStrategicHubAdapterProps) {
  const objectives = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "strategic_objective"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty strategic hub" className="rounded-lg border p-4 text-sm">
        No authorized strategic-objective records were returned for this view.
      </div>
    );
  }
  if (objectives.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Strategic hub unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only strategic-objective records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={objectives.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Strategic-objective evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{objectives.length}</span> authorized{" "}
            {objectives.length === 1 ? "objective" : "objectives"}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {objectives.map((entity) => {
          const statement = metadataText(entity, "value", "description", "statement");
          const category = metadataText(entity, "category", "type");
          return (
            <article key={entity.id} className="rounded-lg border bg-white border-[var(--iw-border)] p-4">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  aria-label={`Select ${entity.name}`}
                  aria-pressed={props.selectedId === entity.id}
                  onClick={() => props.onSelect(entity.id)}
                  className="text-left font-medium focus-visible:ring-2"
                >
                  {entity.name}
                </button>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
              <p className="mt-2 text-sm">{statement ?? NOT_AVAILABLE}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="capitalize">{category ?? NOT_AVAILABLE}</span>
                <span className="capitalize">{entity.status ?? NOT_AVAILABLE}</span>
              </div>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Strategic-hub continuity"
        entities={objectives}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
