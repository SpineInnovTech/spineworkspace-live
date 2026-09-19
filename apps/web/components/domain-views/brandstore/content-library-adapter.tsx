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

export interface BrandstoreContentAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Content asset records render verbatim — type, platform, status, views, and
// publish date are independent authorized fields. Engagement is never
// recomputed and no brand-consistency verdict is inferred.
export function BrandstoreContentAdapter(props: BrandstoreContentAdapterProps) {
  const assets = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "content_asset"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty brand content library"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized content asset records were returned for this view.
      </div>
    );
  }
  if (assets.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Brand content library unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only content asset records for this view.
      </div>
    );
  }

  const withoutStatus = assets.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={assets.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Brand content evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{assets.length}</span> authorized{" "}
            {assets.length === 1 ? "asset" : "assets"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Asset</th>
              <th className="p-3">Type</th>
              <th className="p-3">Platform</th>
              <th className="p-3">Status</th>
              <th className="p-3">Published</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {assets.map((entity) => {
              const publishedAt = metadataDate(entity, "published_at", "publish_date");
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
                    {metadataText(entity, "type", "asset_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "platform", "channel")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {publishedAt !== null ? formatShortDate(publishedAt) : NOT_AVAILABLE}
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
        label="Brand content continuity"
        entities={assets}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
