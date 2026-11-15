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

export interface ContentArticlesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Article records render verbatim — type, status, platform, publish date,
// views, shares, and engagement are independent authorized fields. Engagement
// renders only when authorized and is never recomputed as shares ÷ views;
// a missing status discloses rather than assuming draft.
export function ContentArticlesAdapter(props: ContentArticlesAdapterProps) {
  const articles = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "article"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty content articles"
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
        aria-label="Content articles unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only article records for this view.
      </div>
    );
  }

  const withoutStatus = articles.filter(
    (entity) => metadataText(entity, "status", "content_status") === null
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
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Article</th>
              <th className="p-3">Type</th>
              <th className="p-3">Status</th>
              <th className="p-3">Platform</th>
              <th className="p-3">Published</th>
              <th className="p-3">Views</th>
              <th className="p-3">Shares</th>
              <th className="p-3">Engagement</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {articles.map((entity) => {
              const published = metadataDate(entity, "published_at", "publish_date");
              const views = metadataNumber(entity, "views", "view_count");
              const shares = metadataNumber(entity, "shares", "share_count");
              const engagement = metadataNumber(entity, "engagement", "engagement_rate");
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
                    {metadataText(entity, "type", "content_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "status", "content_status")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "platform", "channel") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {published !== null ? formatShortDate(published) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {views !== null ? views.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {shares !== null ? shares.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {engagement !== null ? engagement : NOT_AVAILABLE}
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
        label="Content continuity"
        entities={articles}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
