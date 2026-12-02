import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildReport, REPORT_PATH, VIEWS_PATH } from "../../../../scripts/platform/coverage.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("platform management coverage", () => {
  it("maps every proposed view to a Console route or records it as missing", () => {
    const model = JSON.parse(readFileSync(path.join(ROOT, VIEWS_PATH), "utf8"));
    const proposed = model.areas.reduce((total: number, area: { views: unknown[] }) => total + area.views.length, 0);
    const report = buildReport();
    expect(report).toContain(`Proposed views: **${proposed}**`);
    expect(report).toContain("## What this matrix does not establish");
    expect(report).not.toContain("| undefined |");
  });

  it("keeps the committed report current", () => {
    expect(readFileSync(path.join(ROOT, REPORT_PATH), "utf8")).toBe(buildReport());
  });
});
