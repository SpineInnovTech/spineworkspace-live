import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Promotion Law (services/pipeline/src/promotion/execution-outcome.ts): canonical Spine mutation
// happens on the Pipeline path, not in the Workbench. Pipeline-owned tables are fenced by
// pg-110 (write_revision), so a Workbench write would also be refused in production.
// Phase B of docs/plans/2026-11-22-workbench-execution-promotion-law.md moves the Workbench's own
// plan/decision mirror (spine.decision_records) to D1; until then only these two files may write it.
const root = join(__dirname, "..", "..");
const scanned = ["app", "lib", "components"];
const write = /(INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+spine\.([a-z_]+)/gi;
const decisionMirror = new Set(["lib/capability/authority-store.ts", "app/api/capability/approve/route.ts"]);

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules" || name.startsWith(".")) return [];
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.|fixtures/.test(name) ? [path] : [];
  });
}

describe("canonical write ownership", () => {
  it("the Workbench never writes Pipeline-owned canonical tables", () => {
    const offenders: string[] = [];
    for (const file of scanned.flatMap((dir) => sources(join(root, dir)))) {
      const rel = relative(root, file);
      for (const match of readFileSync(file, "utf8").matchAll(write)) {
        const table = match[2].toLowerCase();
        if (table === "decision_records" && decisionMirror.has(rel)) continue;
        offenders.push(`${rel}: ${match[0].replace(/\s+/g, " ")}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
