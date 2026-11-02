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

export interface FounderStrategicPrioritiesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Strategic-objective records group by their authorized category field.
// Grouping discloses an authorized field verbatim — it never ranks,
// sequences, or scores objectives into a priority order.
export function FounderStrategicPrioritiesAdapter(props: FounderStrategicPrioritiesAdapterProps) {
  const objectives = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "strategic_objective"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty strategic priorities"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized strategic-objective records were returned for this view.
      </div>
    );
  }
  if (objectives.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Strategic priorities unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only strategic-objective records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of objectives) {
    const category = metadataText(entity, "category", "type") ?? NOT_AVAILABLE;
    const list = groups.get(category) ?? [];
    list.push(entity);
    groups.set(category, list);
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[...groups.entries()].map(([category, records]) => (
          <section
            key={category}
            aria-label={`Category: ${category}`}
            className="rounded-lg border bg-muted/20 p-3"
          >
            <p className="text-xs font-semibold uppercase">
              {category} · {records.length}
            </p>
            <div className="mt-2 space-y-2">
              {records.map((entity) => {
                const statement = metadataText(entity, "value", "description", "statement");
                return (
                  <article key={entity.id} className="rounded-md border bg-white border-[var(--iw-border)] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        aria-label={`Select ${entity.name}`}
                        aria-pressed={props.selectedId === entity.id}
                        onClick={() => props.onSelect(entity.id)}
                        className="text-left text-sm font-medium focus-visible:ring-2"
                      >
                        {entity.name}
                      </button>
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </div>
                    <p className="mt-1 text-xs">{statement ?? NOT_AVAILABLE}</p>
                    <p className="mt-1 text-[10px] capitalize text-muted-foreground">
                      {entity.status ?? NOT_AVAILABLE}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <ContinuityRail
        label="Strategic-priorities continuity"
        entities={objectives}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
