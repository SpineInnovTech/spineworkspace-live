#!/usr/bin/env node
/**
 * G-24 wire transport parity — runs live probe when DATABASE_URL + G24_WIRE_DATABASE_URL are set.
 * Skips cleanly when secrets are absent (CI default).
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

if (!process.env.DATABASE_URL?.trim() || !process.env.G24_WIRE_DATABASE_URL?.trim()) {
  console.log(
    "SKIP check:g24-wire-parity — set DATABASE_URL and G24_WIRE_DATABASE_URL (same Neon branch)"
  );
  process.exit(0);
}

const result = spawnSync(
  "pnpm",
  [
    "--filter",
    "@spineworkspace/spine",
    "exec",
    "vitest",
    "run",
    "src/relational-store-wire-parity.integration.test.ts",
  ],
  { cwd: root, stdio: "inherit", shell: false }
);

if (result.status !== 0) {
  console.error("FAIL check:g24-wire-parity");
  process.exit(result.status ?? 1);
}
console.log("OK check:g24-wire-parity");
