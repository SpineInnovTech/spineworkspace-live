#!/usr/bin/env node
/**
 * Copy a Workbench UI build into services/workbench/public for Workers Static Assets.
 *
 * Sources (first match wins):
 *   1. WORKBENCH_ASSETS_SRC env
 *   2. apps/web/.open-next/assets  (OpenNext / vinext)
 *   3. apps/web/out               (next export, if enabled)
 *
 * Without a source: dry-run exit 0 and print next steps (placeholder public/ kept).
 * Pass --fail to exit 1 when no source is found.
 */
import {
  existsSync,
  cpSync,
  mkdirSync,
  rmSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dest = join(root, "services/workbench/public");
const candidates = [
  process.env.WORKBENCH_ASSETS_SRC,
  join(root, "apps/web/.open-next/assets"),
  join(root, "apps/web/out"),
].filter(Boolean);

const source = candidates.find((p) => existsSync(p));
const fail = process.argv.includes("--fail");
const force = process.argv.includes("--force");

if (!source) {
  const msg = [
    "sync-workbench-static-assets: no build output found.",
    "Expected one of:",
    ...candidates.map((p) => `  - ${p}`),
    "Keep services/workbench/public placeholder until OpenNext/vinext build lands (gap 9b).",
  ].join("\n");
  console.log(msg);
  process.exit(fail ? 1 : 0);
}

if (!force && existsSync(join(dest, "index.html"))) {
  const current = readFileSync(join(dest, "index.html"), "utf8");
  if (current.includes("Spine Workbench") && current.includes("Edge BFF placeholder")) {
    // safe to replace placeholder
  }
}

const stamp = new Date().toISOString();
const staging = join(root, "services/workbench/.assets-staging");
rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
cpSync(source, staging, { recursive: true });
writeFileSync(
  join(staging, ".workbench-assets-manifest.json"),
  JSON.stringify({ source, syncedAt: stamp, dest }, null, 2) + "\n"
);

rmSync(dest, { recursive: true, force: true });
mkdirSync(dirname(dest), { recursive: true });
cpSync(staging, dest, { recursive: true });
rmSync(staging, { recursive: true, force: true });

console.log(`sync-workbench-static-assets: copied ${source} → ${dest}`);
console.log(`syncedAt: ${stamp}`);
