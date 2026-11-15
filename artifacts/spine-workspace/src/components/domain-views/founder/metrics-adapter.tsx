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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface FounderMetricsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// KPI records render initiative, status, investment, revenue, ROI, and
// effort verbatim. ROI is an authorized field on the record — it is never
// recomputed from investment/revenue, and no initiative is scored.
export function FounderMetricsAdapter(props: FounderMetricsAdapterProps) {
  const kpis = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "kpi");
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty founder metrics"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized KPI records were returned for this view.
      </div>
    );
  }
  if (kpis.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Founder metrics unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only KPI records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={kpis.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">KPI evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{kpis.length}</span> authorized{" "}
            {kpis.length === 1 ? "KPI" : "KPIs"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Initiative</th>
              <th className="p-3">Status</th>
              <th className="p-3">Investment</th>
              <th className="p-3">Revenue</th>
              <th className="p-3">ROI</th>
              <th className="p-3">Effort</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {kpis.map((entity) => {
              const initiative = metadataText(entity, "initiative") ?? entity.name;
              const status = metadataText(entity, "status") ?? entity.status;
              const roi = metadataNumber(entity, "roi", "roi_percent");
              const effort = metadataText(entity, "effort");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${initiative}`}
                      aria-pressed={props.selectedId === entity.id}
                      onClick={() => props.onSelect(entity.id)}
                      className="w-full text-left font-medium focus-visible:ring-2"
                    >
                      {initiative}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">{status ?? NOT_AVAILABLE}</td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "investment")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "revenue")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {roi === null ? NOT_AVAILABLE : `${roi}%`}
                  </td>
                  <td className="p-3 text-xs capitalize">{effort ?? NOT_AVAILABLE}</td>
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
        label="Founder-metrics continuity"
        entities={kpis}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
