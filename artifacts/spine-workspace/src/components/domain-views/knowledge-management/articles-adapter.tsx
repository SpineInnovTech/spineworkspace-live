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

export interface KnowledgeArticlesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Article records render verbatim — category, status, author, published date,
// and view count are independent authorized fields. No article is scored or
// ranked and no freshness verdict is inferred from dates.
export function KnowledgeArticlesAdapter(props: KnowledgeArticlesAdapterProps) {
  const articles = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "article"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty knowledge articles"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized article records were returned for this view.
      </div>
    );
  }
  if (articles.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Knowledge articles unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only article records for this view.
      </div>
    );
  }

  const withoutStatus = articles.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={articles.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Article evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{articles.length}</span> authorized{" "}
            {articles.length === 1 ? "article" : "articles"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Article</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Author</th>
              <th className="p-3">Published</th>
              <th className="p-3">Views</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {articles.map((entity) => {
              const publishedAt = metadataDate(entity, "published_at", "publish_date");
              const views = metadataNumber(entity, "views", "view_count");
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
                    {metadataText(entity, "category")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "author", "owner") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {publishedAt !== null ? formatShortDate(publishedAt) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {views !== null ? views.toLocaleString() : NOT_AVAILABLE}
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
        label="Articles continuity"
        entities={articles}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
