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

export interface SupportKnowledgeAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Knowledge articles render as a canvas of evidence cards — title, category,
// excerpt, view count, helpfulness rating, and updated date are independent
// authorized fields. Helpfulness renders verbatim only; no coverage or
// deflection verdict is inferred from counts.
export function SupportKnowledgeAdapter(props: SupportKnowledgeAdapterProps) {
  const articles = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "article"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty support knowledge"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized knowledge article records were returned for this view.
      </div>
    );
  }
  if (articles.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Support knowledge unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only knowledge article records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={articles.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Knowledge evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{articles.length}</span> authorized{" "}
            {articles.length === 1 ? "article" : "articles"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {articles.map((entity) => {
          const views = metadataNumber(entity, "view_count", "views", "viewCount");
          const helpfulness = metadataNumber(entity, "helpfulness_rating", "helpfulness");
          const updated = metadataDate(entity, "updated_at", "created_at");
          return (
            <article
              key={entity.id}
              aria-label={entity.name}
              className="rounded-lg border p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  aria-label={`Select ${entity.name}`}
                  aria-pressed={props.selectedId === entity.id}
                  className="text-left text-sm font-medium focus-visible:ring-2"
                  onClick={() => props.onSelect(entity.id)}
                >
                  {entity.name}
                </button>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
              <p className="text-xs text-muted-foreground">
                {metadataText(entity, "category", "article_category") ?? NOT_AVAILABLE}
              </p>
              <p className="text-xs">
                {metadataText(entity, "excerpt", "summary", "body") ?? NOT_AVAILABLE}
              </p>
              <p className="text-xs text-muted-foreground">
                Views: {views !== null ? views : NOT_AVAILABLE} · Helpfulness:{" "}
                {helpfulness !== null ? `${helpfulness}%` : NOT_AVAILABLE} · Updated:{" "}
                {updated !== null ? formatShortDate(updated) : NOT_AVAILABLE}
              </p>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Knowledge continuity"
        entities={articles}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
