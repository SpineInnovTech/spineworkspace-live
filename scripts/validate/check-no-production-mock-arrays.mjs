#!/usr/bin/env node
/**
 * Fails if production component trees declare `const mock*` fixture arrays
 * (tests and stories excluded). See docs/engineering/FULL-STACK-WIRING-LEDGER.md.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const result = spawnSync(
  "rg",
  [
    "const mock[A-Za-z]+",
    "apps/web/components",
    "--glob",
    "!**/*.test.*",
    "--glob",
    "!**/*.stories.*",
    "--glob",
    "!**/production-fixture-guard.test.tsx",
  ],
  { cwd: root, encoding: "utf8" }
);

if (result.status === 1 && !result.stdout?.trim()) {
  console.log("OK no-production-mock-arrays: no `const mock*` in production components");
  process.exit(0);
}

if (result.status !== 0 && result.stdout?.trim()) {
  console.error("Production mock arrays still present:\n");
  console.error(result.stdout);
  process.exit(1);
}

if (result.stdout?.trim()) {
  console.error("Production mock arrays still present:\n");
  console.error(result.stdout);
  process.exit(1);
}

console.log("OK no-production-mock-arrays");
