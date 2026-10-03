/**
 * Parse SpineWorkspace_Gap_Register.csv for machine audits.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const defaultCsvPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../docs/evidence/2026-10-02/SpineWorkspace_Gap_Register.csv"
);

export function parseGapRegister(csvPath = defaultCsvPath) {
  const text = readFileSync(csvPath, "utf8");
  const lines = text.trim().split("\n");
  const header = lines[0].split(",");
  const statusIdx = header.indexOf("status");
  const idIdx = header.indexOf("id");
  const priorityIdx = header.indexOf("priority");
  const reqIdx = header.indexOf("requirement");

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const cols = [];
    let cur = "";
    let inQuotes = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === '"') {
        inQuotes = !inQuotes;
        continue;
      }
      if (ch === "," && !inQuotes) {
        cols.push(cur);
        cur = "";
        continue;
      }
      cur += ch;
    }
    cols.push(cur);
    rows.push({
      id: cols[idIdx],
      status: cols[statusIdx],
      priority: cols[priorityIdx],
      requirement: cols[reqIdx],
    });
  }
  return rows;
}

export function getBlockingGaps(
  rows,
  { blockingStatuses = ["Unknown", "Conflicting"], priority = null } = {}
) {
  const statusSet = new Set(blockingStatuses);
  return rows.filter(
    (row) =>
      statusSet.has(row.status) && (priority == null || row.priority === priority)
  );
}
