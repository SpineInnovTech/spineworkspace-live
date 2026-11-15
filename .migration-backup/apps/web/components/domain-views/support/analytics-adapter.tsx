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

export interface SupportAnalyticsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Support analytics metric records render verbatim — name, value, unit,
// period, and trend are independent authorized fields. SLA compliance,
// escalation rate, and resolution time render only as authorized metric
// values; they are never recomputed from ticket records, and no support-wide
// roll-up is fabricated when metrics are absent.
export function SupportAnalyticsAdapter(props: SupportAnalyticsAdapterProps) {
  const metrics = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "support_metric"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty support analytics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized support metric records were returned for this view.
      </div>
    );
  }
  if (metrics.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Support analytics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only support metric records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={metrics.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Support analytics evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{metrics.length}</span> authorized{" "}
            {metrics.length === 1 ? "metric" : "metrics"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((entity) => {
          const value = metadataNumber(entity, "value", "metric_value", "score");
          const recorded = metadataDate(entity, "recorded_at", "measured_at", "updated_at");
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
              <p className="font-mono text-2xl font-semibold">
                {value !== null ? value.toLocaleString() : NOT_AVAILABLE}
              </p>
              <p className="text-xs text-muted-foreground">
                {metadataText(entity, "unit", "metric_unit") ?? NOT_AVAILABLE} ·{" "}
                {metadataText(entity, "period", "metric_period", "window") ?? NOT_AVAILABLE}
              </p>
              <p className="text-xs capitalize">
                Trend:{" "}
                {metadataText(entity, "trend", "direction")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
              </p>
              <p className="text-xs text-muted-foreground">
                Recorded: {recorded !== null ? formatShortDate(recorded) : NOT_AVAILABLE}
              </p>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Support analytics continuity"
        entities={metrics}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
