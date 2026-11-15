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
  metadataList,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface KnowledgeHubAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Article records render as a knowledge canvas — category, status, author,
// and tags are independent authorized fields. No completeness, coverage, or
// quality verdict is inferred from them.
export function KnowledgeHubAdapter(props: KnowledgeHubAdapterProps) {
  const articles = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "article"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty knowledge hub" className="rounded-lg border p-4 text-sm">
        No authorized article records were returned for this view.
      </div>
    );
  }
  if (articles.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Knowledge hub unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only article records for this view.
      </div>
    );
  }

  const withoutCategory = articles.filter(
    (entity) => metadataText(entity, "category") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={articles.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Knowledge hub</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{articles.length}</span> authorized{" "}
            {articles.length === 1 ? "article" : "articles"}
            {withoutCategory > 0 ? ` · ${withoutCategory} without a category` : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((entity) => {
          const category = metadataText(entity, "category");
          const status = entity.status ?? metadataText(entity, "status");
          const author = metadataText(entity, "author", "owner");
          const tags = metadataList(entity, "tags") ?? [];
          return (
            <article key={entity.id} className="rounded-lg border p-3">
              <button
                type="button"
                aria-label={`Select ${entity.name}`}
                aria-pressed={props.selectedId === entity.id}
                className="w-full text-left font-medium focus-visible:ring-2"
                onClick={() => props.onSelect(entity.id)}
              >
                {entity.name}
              </button>
              <p className="mt-1 text-xs capitalize">
                {[category, status, author]
                  .filter((value): value is string => value !== null)
                  .map((value) => value.replace(/_/g, " "))
                  .join(" · ") || NOT_AVAILABLE}
              </p>
              {tags.length > 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">{tags.join(", ")}</p>
              ) : null}
              <SignalPill signals={signalsForEntity(entity, props.signals)} />
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Knowledge hub continuity"
        entities={articles}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
