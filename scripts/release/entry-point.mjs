#!/usr/bin/env node
/**
 * Reads a Worker entry point from a wrangler configuration, TOML or JSONC.
 *
 * The release validator used a TOML-only grep (`main = "…"`), so every JSONC unit - apps/platform today,
 * apps/workbench next - failed with "missing Worker entry point" even though the config was correct. This
 * module is the single reader for both formats so the validator cannot drift again.
 *
 *   node scripts/release/entry-point.mjs <wrangler.toml|wrangler.jsonc>   prints the entry point or nothing
 *   import { readEntryPoint } from "./entry-point.mjs"                    for tests
 */
import { readFileSync } from "node:fs";

export function readEntryPoint(text) {
  const toml = text.match(/^\s*main\s*=\s*"([^"]+)"/m);
  if (toml) return toml[1];
  const json = text.match(/"main"\s*:\s*"([^"]+)"/);
  return json ? json[1] : null;
}

export function isOpenNextEntry(entry) {
  return typeof entry === "string" && entry.startsWith(".open-next/");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file) process.exit(2);
  try {
    const entry = readEntryPoint(readFileSync(file, "utf8"));
    if (entry) process.stdout.write(entry);
  } catch {
    process.exit(1);
  }
}
