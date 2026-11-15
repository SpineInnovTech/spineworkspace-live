---
name: xlsx
description: Parse, generate, format, and manipulate Excel (.xlsx) files using SheetJS (xlsx package) in Node.js and TypeScript. Use when working with spreadsheets, workbook data, sheet_to_json, inlineStr parsing, or emitting Excel reports and artifacts.
metadata:
  author: spineworkspace
  version: "1.0.0"
---

# Excel / XLSX Parsing & Generation Skill

This skill provides best practices for parsing, generating, transforming, and validating Excel `.xlsx` files using SheetJS (`xlsx`) in Node.js / TypeScript.

## 1. SheetJS Package Import

In workspace packages or scripts:

```ts
import XLSX from "xlsx";
// Or for lazy loading in tools/scripts:
// const XLSX = require("xlsx");
```

## 2. Hardened XLSX Reading (`inlineStr` & Blank Resilience)

To prevent silent data drops when workbooks contain `inlineStr` cells (`t="inlineStr"`) or sparse rows:

```ts
import XLSX from "xlsx";

export function readSheetRobust(filePath: string, sheetIndex = 0) {
  const wb = XLSX.readFile(filePath, {
    cellDates: true,
    sheetStubs: false,
    cellFormula: false,
    cellHTML: false,
  });

  const sheetName = wb.SheetNames[sheetIndex];
  const sheet = wb.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet at index ${sheetIndex} not found in ${filePath}`);
  }

  // Parse to objects using display values and blank resilience:
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false, // use formatted text representation for inlineStr/numbers
    blankrows: false, // omit completely blank rows
  });
}
```

## 3. Header Detection & Custom Row Parsing

When headers are not on row 0:

```ts
export type SheetRow = (string | number | boolean | null | undefined)[];

export function readRawSheetRows(filePath: string, sheetName: string): SheetRow[] {
  const wb = XLSX.readFile(filePath, { cellDates: true, cellFormula: false, cellHTML: false });
  const sheet = wb.Sheets[sheetName];
  return XLSX.utils.sheet_to_json<SheetRow>(sheet, {
    header: 1,
    defval: null,
    raw: false,
    blankrows: false,
  });
}

export function parseRowsWithHeader<T extends Record<string, unknown>>(
  rows: SheetRow[],
  headerRowIndex: number
): T[] {
  const headers = rows[headerRowIndex].map((h) => (typeof h === "string" ? h.trim() : ""));
  const records: T[] = [];

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every((c) => c === null || c === undefined || c === "")) continue;
    const record: Record<string, unknown> = {};
    for (let col = 0; col < headers.length; col++) {
      const key = headers[col];
      if (!key) continue;
      record[key] = row[col] === undefined ? null : row[col];
    }
    records.push(record as T);
  }
  return records;
}
```

## 4. Writing & Exporting XLSX Workbooks

```ts
import XLSX from "xlsx";
import fs from "fs";
import path from "path";

export function writeJsonToXlsx<T extends Record<string, unknown>>(
  data: T[],
  sheetName: string,
  outputPath: string
) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  XLSX.writeFile(workbook, outputPath);
}
```

## 5. Summary Checklist

- [x] Use `defval: ""` and `raw: false` when calling `sheet_to_json` to safely read `inlineStr` cells.
- [x] Use `blankrows: false` to filter out empty trailing/header padding rows.
- [x] Handle header offset logic explicitly when spreadsheets contain metadata in header rows.
