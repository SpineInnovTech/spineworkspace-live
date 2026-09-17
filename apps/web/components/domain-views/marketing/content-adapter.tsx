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
  metadataList,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface ContentAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Content asset records render verbatim — type, platform, status, publish
// date, views, shares, and engagement are independent authorized fields.
// Engagement renders only as the authorized figure; it is never recomputed
// from shares ÷ views, and a missing status is disclosed, never assumed draft.
export function ContentAdapter(props: ContentAdapterProps) {
  const assets = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "content_asset"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty content library" className="rounded-lg border p-4 text-sm">
        No authorized content assets were returned for this view.
      </div>
    );
  }
  if (assets.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Content library unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only content asset records for this view.
      </div>
    );
  }

  const noStatus = assets.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;
  const unpublished = assets.filter(
    (entity) =>
      metadataDate(entity, "published_at", "publishedAt", "publish_date") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={assets.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Content truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{assets.length}</span> authorized{" "}
            {assets.length === 1 ? "asset" : "assets"}
            {noStatus > 0 ? ` · ${noStatus} without a status` : ""}
            {unpublished > 0 ? ` · ${unpublished} without a publish date` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Asset</th>
              <th className="p-3">Type</th>
              <th className="p-3">Platform</th>
              <th className="p-3">Status</th>
              <th className="p-3">Published</th>
              <th className="p-3">Views</th>
              <th className="p-3">Shares</th>
              <th className="p-3">Engagement</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {assets.map((entity) => {
              const published = metadataDate(
                entity,
                "published_at",
                "publishedAt",
                "publish_date"
              );
              const views = metadataNumber(entity, "views", "view_count");
              const shares = metadataNumber(entity, "shares", "share_count");
              const engagement = metadataNumber(entity, "engagement", "engagement_rate");
              const tags = metadataList(entity, "tags");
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
                    {tags !== null && tags.length > 0 ? (
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {tags.join(" · ")}
                      </div>
                    ) : null}
                  </td>
                  <td className="p-3 text-xs">{metadataText(entity, "type") ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "platform") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status")) ?? NOT_AVAILABLE}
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
                    {engagement !== null ? `${engagement}%` : NOT_AVAILABLE}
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
        entities={assets}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
