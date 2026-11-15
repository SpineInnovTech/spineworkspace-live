const ALLOWED_STATUSES = new Set([
  "Proven",
  "Proven locally",
  "Integrated",
  "Demonstrated",
  "Release-ready",
  "In progress",
  "Pending",
  "Blocked",
  "Historical",
  "Superseded",
]);

// Preserve empty cells and escaped pipes: either can precede the Status column.
function cells(line) {
  if (!line.trim().startsWith("|")) return null;
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
}
function plain(cell) {
  return cell
    .replace(/^\*\*(.*)\*\*$/, "$1")
    .replace(/^_(.*)_$/, "$1")
    .trim();
}
function separator(row) {
  return row && row.length > 0 && row.every((cell) => /^:?-{3,}:?$/.test(cell));
}

export function traceabilityStatusProblems(text) {
  const problems = [];
  const lines = text.split("\n");
  let statusIndex = -1;
  for (let index = 0; index < lines.length; index += 1) {
    const row = cells(lines[index]);
    if (!row) {
      statusIndex = -1;
      continue;
    }
    if (separator(cells(lines[index + 1] || ""))) {
      statusIndex = row.findIndex((cell) => plain(cell) === "Status");
      index += 1;
      continue;
    }
    if (statusIndex === -1 || separator(row)) continue;
    const status = plain(row[statusIndex] || "");
    if (!ALLOWED_STATUSES.has(status)) {
      problems.push(
        `TRACEABILITY.md:${index + 1}: disallowed status "${status}" in row: ${row[0]?.slice(0, 50)}`
      );
    }
  }
  return problems;
}
