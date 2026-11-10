"use client";

import { DataTable, PlatformBadge, type DataTableColumn } from "@spineworkspace/design-system";
import type { ReconciliationRow } from "@/lib/server/console/contracts";

const recTone = { pending: "info", matched: "success", mismatch: "warning", resolved: "neutral" } as const;
const verTone = { pending: "info", verified: "success", failed: "danger" } as const;

const columns: Array<DataTableColumn<ReconciliationRow>> = [
  { key: "id", header: "Record", mono: true, width: "110px", value: (r) => r.id, render: (r) => r.id.slice(0, 8) },
  { key: "runId", header: "Run", mono: true, width: "110px", value: (r) => r.runId ?? "", render: (r) => r.runId?.slice(0, 8) ?? "—" },
  { key: "outcomeEventRef", header: "Outcome event", mono: true, value: (r) => r.outcomeEventRef ?? "", render: (r) => r.outcomeEventRef ?? "—" },
  { key: "verificationState", header: "Verification", width: "120px", render: (r) => <PlatformBadge variant={verTone[r.verificationState]}>{r.verificationState}</PlatformBadge> },
  { key: "reconciliationState", header: "Reconciliation", width: "130px", render: (r) => <PlatformBadge variant={recTone[r.reconciliationState]}>{r.reconciliationState}</PlatformBadge> },
  { key: "mismatchReason", header: "Mismatch reason", value: (r) => r.mismatchReason ?? "", render: (r) => r.mismatchReason ?? "—" },
  { key: "updatedAt", header: "Updated", mono: true, width: "170px", render: (r) => new Date(r.updatedAt).toLocaleString() },
];

export function ReconciliationTable({ rows }: { rows: ReconciliationRow[] }) {
  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      filterPlaceholder="Filter records…"
      caption="Reconciliation records for this tenant"
    />
  );
}
