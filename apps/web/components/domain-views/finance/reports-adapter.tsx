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

export interface ReportsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Financial report records render verbatim — title, period, summary, type,
// and generated date are independent authorized fields. A missing summary
// or generation date is disclosed; no margin, collections, or cashflow
// roll-up is fabricated from the report list.
export function ReportsAdapter(props: ReportsAdapterProps) {
  const reports = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "financial_report"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty financial reports"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized financial reports were returned for this view.
      </div>
    );
  }
  if (reports.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Financial reports unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only financial report records for this view.
      </div>
    );
  }

  const withoutPeriod = reports.filter(
    (entity) => metadataText(entity, "period", "time_period", "reporting_period") === null
  ).length;
  const withoutGenerated = reports.filter(
    (entity) => metadataDate(entity, "generated_at", "generatedAt", "created_at") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={reports.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Report truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{reports.length}</span> authorized{" "}
            {reports.length === 1 ? "report" : "reports"}
            {withoutPeriod > 0 ? ` · ${withoutPeriod} without a period` : ""}
            {withoutGenerated > 0 ? ` · ${withoutGenerated} without a generation date` : ""}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {reports.map((entity) => {
          const generated = metadataDate(entity, "generated_at", "generatedAt", "created_at");
          return (
            <article
              key={entity.id}
              aria-label={`Financial report ${entity.name}`}
              className="rounded-lg border p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left font-medium focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {metadataText(entity, "period", "time_period", "reporting_period") ??
                      NOT_AVAILABLE}{" "}
                    ·{" "}
                    <span className="capitalize">
                      {metadataText(entity, "type", "report_type") ?? NOT_AVAILABLE}
                    </span>{" "}
                    · generated {generated !== null ? formatShortDate(generated) : NOT_AVAILABLE}
                  </p>
                </div>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {metadataText(entity, "summary", "description", "abstract") ?? NOT_AVAILABLE}
              </p>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Reports continuity"
        entities={reports}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
