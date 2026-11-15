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

export interface WebsiteAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Web metric records render verbatim — slug, page type, status, views,
// unique visitors, bounce rate, conversions, seo score, and published date
// are independent authorized values. Bounce rate is never recomputed, a low
// seo score is never promoted into a page-health verdict, and missing
// publish dates are disclosed.
export function WebsiteAdapter(props: WebsiteAdapterProps) {
  const pages = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "web_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty website metrics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized web metrics were returned for this view.
      </div>
    );
  }
  if (pages.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Website metrics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only web metric records for this view.
      </div>
    );
  }

  const noSlug = pages.filter(
    (entity) => metadataText(entity, "slug", "path", "url") === null
  ).length;
  const noPublished = pages.filter(
    (entity) => metadataDate(entity, "published_at", "publishedAt", "published") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={pages.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Website truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{pages.length}</span> authorized{" "}
            {pages.length === 1 ? "page metric" : "page metrics"}
            {noSlug > 0 ? ` · ${noSlug} without a slug` : ""}
            {noPublished > 0 ? ` · ${noPublished} without a publish date` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Page</th>
              <th className="p-3">Type</th>
              <th className="p-3">Status</th>
              <th className="p-3">Views</th>
              <th className="p-3">Unique visitors</th>
              <th className="p-3">Bounce rate</th>
              <th className="p-3">Conversions</th>
              <th className="p-3">SEO score</th>
              <th className="p-3">Published</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {pages.map((entity) => {
              const views = metadataNumber(entity, "views", "pageviews", "page_views");
              const uniques = metadataNumber(
                entity,
                "unique_visitors",
                "uniqueVisitors",
                "visitors"
              );
              const bounce = metadataNumber(entity, "bounce_rate", "bounceRate");
              const conversions = metadataNumber(entity, "conversions");
              const seo = metadataNumber(entity, "seo_score", "seoScore");
              const published = metadataDate(entity, "published_at", "publishedAt", "published");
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
                    <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                      {metadataText(entity, "slug", "path", "url") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "page_type", "pageType", "type") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {views !== null ? views.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {uniques !== null ? uniques.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {bounce !== null ? `${bounce}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {conversions !== null ? conversions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">{seo !== null ? seo : NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {published !== null ? formatShortDate(published) : NOT_AVAILABLE}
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
        label="Website continuity"
        entities={pages}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
