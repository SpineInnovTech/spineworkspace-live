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

export interface ProductRoadmapAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "unspecified";

// Roadmap features group by their authorized status only — quarter, theme,
// owner, priority, and effort render verbatim; records without a status land
// in an explicit unspecified column rather than being assigned one.
export function ProductRoadmapAdapter(props: ProductRoadmapAdapterProps) {
  const items = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "feature"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty roadmap" className="rounded-lg border p-4 text-sm">
        No authorized roadmap items were returned for this view.
      </div>
    );
  }
  if (items.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Roadmap unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only feature records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of items) {
    const status = (
      entity.status ?? metadataText(entity, "status", "stage")
    )?.toLowerCase() ?? UNSPECIFIED;
    groups.set(status, [...(groups.get(status) ?? []), entity]);
  }
  const unspecified = groups.get(UNSPECIFIED)?.length ?? 0;
  const groupNames = [...groups.keys()].sort((a, b) =>
    a === UNSPECIFIED ? 1 : b === UNSPECIFIED ? -1 : a.localeCompare(b)
  );

  return (
    <div className="space-y-4" data-authorized-record-count={items.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Roadmap truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{items.length}</span> authorized{" "}
            {items.length === 1 ? "item" : "items"} across{" "}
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
                const quarter = metadataText(entity, "quarter", "cycle");
                const target = metadataDate(entity, "target_date", "targetDate", "due_date");
                const theme = metadataText(entity, "theme", "category");
                const owner = metadataText(entity, "owner", "owner_name", "assignee");
                const priority = metadataText(entity, "priority");
                const effort = metadataText(entity, "effort", "estimate", "size");
                const description = metadataText(entity, "description", "summary");
                return (
                  <article key={entity.id} className="rounded-md border p-3 text-sm">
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
                      {quarter ?? (target !== null ? formatShortDate(target) : NOT_AVAILABLE)}
                      {" · "}
                      {theme ?? NOT_AVAILABLE}
                    </div>
                    {description !== null && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                        {description}
                      </p>
                    )}
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{owner ?? NOT_AVAILABLE}</span>
                      <span className="capitalize">
                        {priority !== null ? `Priority: ${priority}` : ""}
                        {priority !== null && effort !== null ? " · " : ""}
                        {effort !== null ? `Effort: ${effort}` : ""}
                      </span>
                    </div>
                    <div className="mt-2">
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
        label="Roadmap continuity"
        entities={items}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
