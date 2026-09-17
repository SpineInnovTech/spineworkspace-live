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

export interface RevOpsQuotaAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Quota records render verbatim — rep, quota, revenue, attainment, and deal
// count are independent authorized fields. Attainment renders only when
// authorized, never recomputed as revenue ÷ quota, and no coverage verdict
// is inferred.
export function RevOpsQuotaAdapter(props: RevOpsQuotaAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "quota"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty quotas" className="rounded-lg border p-4 text-sm">
        No authorized quota records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Quotas unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only quota records for this view.
      </div>
    );
  }

  const withoutOwner = records.filter(
    (entity) => metadataText(entity, "rep", "rep_name", "owner", "owner_name") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Quota truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "quota" : "quotas"}
            {withoutOwner > 0 ? ` · ${withoutOwner} without a rep` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Rep</th>
              <th className="p-3">Period</th>
              <th className="p-3">Quota</th>
              <th className="p-3">Revenue</th>
              <th className="p-3">Attainment</th>
              <th className="p-3">Deals</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const attainment = metadataNumber(entity, "attainment", "attainment_pct");
              const deals = metadataNumber(entity, "deals", "deal_count", "dealCount");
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
                      {metadataText(entity, "rep", "rep_name", "owner", "owner_name") ??
                        entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "period", "quarter", "quota_period") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "quota", "quota_amount", "target")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "revenue", "closed_revenue", "attained")}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {attainment !== null ? `${attainment}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {deals !== null ? deals : NOT_AVAILABLE}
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
        label="Quota continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
