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
  formatEntityCurrency,
  formatShortDate,
  metadataDate,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface SocialAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Social metric records render verbatim — platform, impressions, clicks, ctr,
// conversions, engagement, and cost are independent authorized values. CTR is
// never recomputed from clicks ÷ impressions, engagement is never derived,
// and no channel-performance verdict is inferred.
export function SocialAdapter(props: SocialAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "social_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty social metrics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized social metrics were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Social metrics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only social metric records for this view.
      </div>
    );
  }

  const noPlatform = metrics.filter(
    (entity) => metadataText(entity, "platform", "channel", "network") === null
  ).length;
  const noImpressions = metrics.filter(
    (entity) => metadataNumber(entity, "impressions", "reach") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Social truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric record" : "metric records"}
            {noPlatform > 0 ? ` · ${noPlatform} without a platform` : ""}
            {noImpressions > 0 ? ` · ${noImpressions} without an impressions count` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Metric</th>
              <th className="p-3">Platform</th>
              <th className="p-3">Period</th>
              <th className="p-3">Impressions</th>
              <th className="p-3">Clicks</th>
              <th className="p-3">CTR</th>
              <th className="p-3">Engagement</th>
              <th className="p-3">Conversions</th>
              <th className="p-3">Cost</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {metrics.map((entity) => {
              const impressions = metadataNumber(entity, "impressions", "reach");
              const clicks = metadataNumber(entity, "clicks");
              const ctr = metadataNumber(entity, "ctr", "click_through_rate");
              const engagement = metadataNumber(entity, "engagement", "engagement_rate");
              const conversions = metadataNumber(entity, "conversions");
              const period = metadataDate(entity, "period", "date", "reported_at");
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
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {metadataText(entity, "metric_type", "category") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "platform", "channel", "network") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {period !== null ? formatShortDate(period) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {impressions !== null ? impressions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {clicks !== null ? clicks.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {ctr !== null ? `${ctr}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {engagement !== null ? `${engagement}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {conversions !== null ? conversions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "cost", "spend")}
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
        label="Social continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
