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

export interface InvoicesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Invoice records render verbatim — number, customer, amount, status, due
// date, and issue date are independent authorized fields. Status renders as
// authorized, never re-derived from due date vs today, and no aging or
// collections verdict is inferred.
export function InvoicesAdapter(props: InvoicesAdapterProps) {
  const invoices = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "invoice"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty invoices" className="rounded-lg border p-4 text-sm">
        No authorized invoices were returned for this view.
      </div>
    );
  }
  if (invoices.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Invoices unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only invoice records for this view.
      </div>
    );
  }

  const withoutStatus = invoices.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;
  const withoutDue = invoices.filter(
    (entity) => metadataDate(entity, "due_date", "dueDate", "due") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={invoices.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Invoice truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{invoices.length}</span> authorized{" "}
            {invoices.length === 1 ? "invoice" : "invoices"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
            {withoutDue > 0 ? ` · ${withoutDue} without a due date` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Invoice</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Due date</th>
              <th className="p-3">Issued</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {invoices.map((entity) => {
              const due = metadataDate(entity, "due_date", "dueDate", "due");
              const issued = metadataDate(entity, "issue_date", "issueDate", "issued_at");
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
                      {metadataText(entity, "invoice_number", "invoiceNumber", "number") ??
                        entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "customer_name", "customerName", "customer", "account") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "amount", "total", "value")}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(due) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {issued !== null ? formatShortDate(issued) : NOT_AVAILABLE}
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
        label="Invoices continuity"
        entities={invoices}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
