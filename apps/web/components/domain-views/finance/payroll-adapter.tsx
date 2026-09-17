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

export interface PayrollAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Payroll records render verbatim — payee, period, gross, net, deductions,
// status, and pay date are independent authorized fields. Net is never
// recomputed as gross − deductions, and no headcount or payroll-cost
// roll-up is fabricated from partial records.
export function PayrollAdapter(props: PayrollAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "payroll"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty payroll" className="rounded-lg border p-4 text-sm">
        No authorized payroll records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Payroll unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only payroll records for this view.
      </div>
    );
  }

  const withoutPayee = records.filter(
    (entity) => metadataText(entity, "payee", "employee", "employee_name") === null
  ).length;
  const withoutPeriod = records.filter(
    (entity) => metadataText(entity, "period", "pay_period", "payPeriod") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Payroll truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "record" : "records"}
            {withoutPayee > 0 ? ` · ${withoutPayee} without a payee` : ""}
            {withoutPeriod > 0 ? ` · ${withoutPeriod} without a period` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Payee</th>
              <th className="p-3">Period</th>
              <th className="p-3">Gross</th>
              <th className="p-3">Deductions</th>
              <th className="p-3">Net</th>
              <th className="p-3">Status</th>
              <th className="p-3">Pay date</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const payDate = metadataDate(entity, "pay_date", "payDate", "paid_at");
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
                      {metadataText(entity, "payee", "employee", "employee_name") ?? entity.name}
                    </button>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {metadataText(entity, "department", "team") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "period", "pay_period", "payPeriod") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "gross", "gross_pay", "grossPay")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "deductions", "total_deductions")}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {formatEntityCurrency(entity, "net", "net_pay", "netPay")}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {payDate !== null ? formatShortDate(payDate) : NOT_AVAILABLE}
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
        label="Payroll continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
