import fs from "node:fs";
import XLSX from "xlsx";

export type SheetRow = (string | number | boolean | null | undefined)[];

export function readSheet(filePath: string, sheetName: string): SheetRow[] {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, {
    type: "buffer",
    cellFormula: false,
    cellHTML: false,
    cellDates: true,
    sheetStubs: false,
  });
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found in ${filePath}`);
  }
  return XLSX.utils.sheet_to_json<SheetRow>(sheet, {
    header: 1,
    defval: null,
    raw: false,
    blankrows: false,
  });
}

export function findHeaderIndex(rows: SheetRow[]): number {
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (
      row &&
      row.some(
        (cell) => typeof cell === "string" && cell.toLowerCase().replace(/\s+/g, "").includes("id")
      )
    ) {
      return i;
    }
  }
  return -1;
}

export function findHeaderByExact(rows: SheetRow[], matcher: (cell: string) => boolean): number {
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row && row.some((cell) => typeof cell === "string" && matcher(cell.trim()))) {
      return i;
    }
  }
  return -1;
}

export function parseRows<T extends Record<string, unknown>>(
  rows: SheetRow[],
  headerRowIndex: number
): T[] {
  const headers = rows[headerRowIndex].map((h) => (typeof h === "string" ? h.trim() : ""));
  const out: T[] = [];
  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every((c) => c === null || c === undefined || c === "")) continue;
    const record: Record<string, unknown> = {};
    for (let col = 0; col < headers.length; col++) {
      const key = headers[col];
      if (!key) continue;
      const value = row[col];
      record[key] = value === undefined ? null : value;
    }
    out.push(record as T);
  }
  return out;
}

/** Normalise semicolon-separated strings into trimmed tokens, dropping empties. */
export function splitTokens(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  return String(value)
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const toLowerSnake = (value: unknown): string =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

export const toKebab = (value: string): string => value.replace(/_/g, "-");
