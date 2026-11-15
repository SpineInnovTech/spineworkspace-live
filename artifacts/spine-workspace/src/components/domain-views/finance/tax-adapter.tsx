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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface TaxAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Tax records render verbatim — jurisdiction, period, type, amount, filing
// date, due date, and status are independent authorized fields. Status
// renders as authorized, never re-derived from due date vs today, and no
// exposure or filing-risk verdict is inferred.
export function TaxAdapter(props: TaxAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "tax_record"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty tax records" className="rounded-lg border p-4 text-sm">
        No authorized tax records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Tax records unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only tax records for this view.
      </div>
    );
  }

  const withoutJurisdiction = records.filter(
    (entity) => metadataText(entity, "jurisdiction", "authority", "region") === null
  ).length;
  const withoutStatus = records.filter(
    (entity) => (entity.status ?? metadataText(entity, "status", "filing_status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Tax truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "tax record" : "tax records"}
            {withoutJurisdiction > 0 ? ` · ${withoutJurisdiction} without a jurisdiction` : ""}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Record</th>
              <th className="p-3">Jurisdiction</th>
              <th className="p-3">Type</th>
              <th className="p-3">Period</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Due</th>
              <th className="p-3">Filed</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const due = metadataDate(entity, "due_date", "dueDate", "due");
              const filed = metadataDate(entity, "filed_at", "filedAt", "filed");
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
                  <td className="p-3 text-xs">
                    {metadataText(entity, "jurisdiction", "authority", "region") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "type", "tax_type", "taxType") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "period", "tax_period", "taxPeriod") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "amount", "amount_due", "total")}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(due) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {filed !== null ? formatShortDate(filed) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {entity.status ??
                      metadataText(entity, "status", "filing_status") ??
                      NOT_AVAILABLE}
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
        label="Tax continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
