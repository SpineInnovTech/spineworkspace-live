#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const reportPath = join(process.cwd(), ".fabric", "effective-config", "equivalence-report.json");

if (!existsSync(reportPath)) {
  console.error("fabric:verify-equivalence — missing equivalence-report.json (run pnpm fabric:compile first)");
  process.exit(1);
}

const report = JSON.parse(readFileSync(reportPath, "utf8"));
if (report.result !== "PASS") {
  console.error("fabric:verify-equivalence — FAIL");
  for (const c of report.comparisons ?? []) {
    if (!c.equal) {
      console.error(`  ${c.key}: compiled=${c.compiled} authority=${c.runtimeAuthority}`);
    }
  }
  process.exit(1);
}

console.log(`fabric:verify-equivalence — PASS (${report.environment})`);
