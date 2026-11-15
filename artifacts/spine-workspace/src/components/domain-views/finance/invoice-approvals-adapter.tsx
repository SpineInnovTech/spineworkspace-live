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

export interface InvoiceApprovalsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Approval-queue invoice records render verbatim — vendor, amount, due
// date, submitter, and decision status are independent authorized fields.
// The queue groups rows by the authorized status only; the UI never takes
// an approval decision itself — consequential execution stays behind
// governed commands — and a missing status is disclosed, never assumed
// pending.
export function InvoiceApprovalsAdapter(props: InvoiceApprovalsAdapterProps) {
  const invoices = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "invoice"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty invoice approvals"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized invoices were returned for this view.
      </div>
    );
  }
  if (invoices.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Invoice approvals unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only invoice records for this view.
      </div>
    );
  }

  const statusOf = (entity: AuthorizedSpineEntity) =>
    entity.status ?? metadataText(entity, "status", "approval_status") ?? null;
  const pending = invoices.filter((entity) => statusOf(entity) === "pending");
  const decided = invoices.filter(
    (entity) => statusOf(entity) !== null && statusOf(entity) !== "pending"
  );
  const withoutStatus = invoices.filter((entity) => statusOf(entity) === null);

  return (
    <div className="space-y-4" data-authorized-record-count={invoices.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Approval truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{invoices.length}</span> authorized{" "}
            {invoices.length === 1 ? "invoice" : "invoices"} ·{" "}
            <span className="font-mono">{pending.length}</span> pending ·{" "}
            <span className="font-mono">{decided.length}</span> decided
            {withoutStatus.length > 0 ? ` · ${withoutStatus.length} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Invoice</th>
              <th className="p-3">Vendor</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Due date</th>
              <th className="p-3">Submitted by</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {invoices.map((entity) => {
              const due = metadataDate(entity, "due_date", "dueDate", "due");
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
                      {metadataText(
                        entity,
                        "invoice_number",
                        "invoiceNumber",
                        "invoice_id",
                        "number"
                      ) ?? entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "vendor", "vendor_name", "payee") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "amount", "total", "value")}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(due) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "submitted_by", "submittedBy", "requester") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{statusOf(entity) ?? NOT_AVAILABLE}</td>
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
        label="Invoice approvals continuity"
        entities={invoices}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
