import type { BoardRow, BoardSurface } from "./server/board/types";

type ConnectionSummaryInput = {
  state: BoardSurface["state"];
  rows: readonly BoardRow[];
};

/** Counts connections the marketplace owner reports as authorized or connected. */
export function connectionSummaryValue(surface: ConnectionSummaryInput): string {
  if (surface.state !== "ready" && surface.state !== "empty") return "";
  const connected = surface.rows.filter(
    (row) => row.cells.authorization === "active" || row.cells.connected === "yes"
  ).length;
  return `${connected} of ${surface.rows.length}`;
}

/** Rows that are not fully authorized/connected — used for attention KPIs. */
export function countConnectionsNeedingAttention(rows: readonly BoardRow[]): number {
  return rows.filter((row) => {
    const auth = row.cells.authorization;
    if (
      auth === "pending" ||
      auth === "degraded" ||
      auth === "revoked" ||
      auth === "expired"
    ) {
      return true;
    }
    return row.cells.connected === "no";
  }).length;
}
