"use client";

import { useState } from "react";
import { MatrixStateBadge, Panel } from "@spineworkspace/design-system";
import { ConnectorSubpage } from "../../components/subpage";
import { CAPABILITY_MATRIX, MATRIX_COLUMNS, type MatrixRow } from "../../lib/fixtures";
import type { MatrixCellState } from "@spineworkspace/design-system";

const CELL_COLORS: Record<MatrixCellState, string> = {
  connected: "bg-[color:var(--oa-success)]/15",
  available: "bg-muted/30",
  shared: "bg-primary/15",
  "approval-required": "bg-[color:var(--oa-info)]/15",
  "missing-auth": "bg-[color:var(--oa-warning)]/15",
  degraded: "bg-[color:var(--oa-warning)]/15",
  denied: "bg-[color:var(--oa-destructive)]/15",
  revoked: "bg-[color:var(--oa-destructive)]/15",
  expired: "bg-[color:var(--oa-warning)]/15",
  restricted: "bg-[color:var(--oa-warning)]/15",
  "configuration-required": "bg-[color:var(--oa-info)]/15",
  "not-installed": "bg-muted/10",
  "unsupported-host": "bg-muted/10",
};

const LEGEND: Array<{ state: MatrixCellState; label: string }> = [
  { state: "connected", label: "Connected" },
  { state: "shared", label: "Shared" },
  { state: "available", label: "Available" },
  { state: "approval-required", label: "Approval required" },
  { state: "missing-auth", label: "Missing auth" },
  { state: "unsupported-host", label: "Unsupported" },
  { state: "not-installed", label: "Not installed" },
  { state: "denied", label: "Denied" },
];

function CellDetail({ row, col, state }: { row: string; col: string; state: MatrixCellState }) {
  return (
    <div className="rounded-lg border border-border bg-popover p-3 text-xs shadow-md w-48">
      <p className="font-semibold text-foreground">{row}</p>
      <p className="text-muted-foreground">Host: {col}</p>
      <div className="mt-2">
        <MatrixStateBadge state={state} />
      </div>
    </div>
  );
}

export default function MatricesPage() {
  const [active, setActive] = useState<{ rowId: string; col: number } | null>(null);

  return (
    <ConnectorSubpage
      active="matrices"
      title="Capability matrix"
      description="Capability × host access at a glance. Each cell shows the effective grant state — click any cell to inspect."
    >
      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {LEGEND.map(({ state, label }) => (
          <div
            key={state}
            className={`flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs ${CELL_COLORS[state]}`}
          >
            <MatrixStateBadge state={state} />
          </div>
        ))}
      </div>

      <Panel className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="sticky left-0 bg-muted/40 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground w-56">
                Capability
              </th>
              {MATRIX_COLUMNS.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CAPABILITY_MATRIX.map((row) => (
              <tr key={row.id} className="border-t border-border">
                <td className="sticky left-0 bg-card px-4 py-3 font-mono text-xs font-medium text-foreground w-56">
                  {row.name}
                </td>
                {row.cells.map((cell, i) => {
                  const isActive = active?.rowId === row.id && active?.col === i;
                  return (
                    <td
                      key={i}
                      className={`relative px-3 py-2.5 text-center cursor-pointer transition-colors ${CELL_COLORS[cell]} ${isActive ? "ring-2 ring-inset ring-primary" : "hover:brightness-110"}`}
                      onClick={() => setActive(isActive ? null : { rowId: row.id, col: i })}
                      role="button"
                      tabIndex={0}
                      aria-label={`${row.name} on ${MATRIX_COLUMNS[i]}: ${cell}`}
                      aria-expanded={isActive}
                      onKeyDown={(e) =>
                        e.key === "Enter" && setActive(isActive ? null : { rowId: row.id, col: i })
                      }
                    >
                      <MatrixStateBadge state={cell} />
                      {isActive && (
                        <div className="absolute left-1/2 top-full z-20 mt-1.5 -translate-x-1/2">
                          <CellDetail row={row.name} col={MATRIX_COLUMNS[i]} state={cell} />
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(
          ["connected", "shared", "approval-required", "unsupported-host"] as MatrixCellState[]
        ).map((state) => {
          const count = CAPABILITY_MATRIX.flatMap((r) => r.cells).filter((c) => c === state).length;
          return (
            <div key={state} className="rounded-lg border border-border bg-card p-4 text-center">
              <p className="text-2xl font-semibold tabular-nums text-foreground">{count}</p>
              <div className="mt-1 flex justify-center">
                <MatrixStateBadge state={state} />
              </div>
            </div>
          );
        })}
      </div>
    </ConnectorSubpage>
  );
}
