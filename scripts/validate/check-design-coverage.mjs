#!/usr/bin/env node
/**
 * Design coverage audit for the Platform and Marketing frontends.
 *
 * Joins the curated design-coverage map (`apps/platform/lib/design-coverage-map.json`) with the
 * acceptance matrix (`docs/operations/platform-acceptance-matrix.json`) and the marketing routes.
 * A Console destination is DESIGNED only when an active UX Pilot frame names it; everything else
 * is the design backlog. Applied frames must carry their `data-uxpilot-frame` marker in code.
 *
 *   node scripts/validate/check-design-coverage.mjs
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const MAP_PATH = "apps/platform/lib/design-coverage-map.json";
const MATRIX_PATH = "docs/operations/platform-acceptance-matrix.json";
const BACKLOG_PATH = "docs/operations/platform-design-backlog.json";
const MARKETING_APP_DIR = "apps/marketing/app";

const map = JSON.parse(readFileSync(join(ROOT, MAP_PATH), "utf8"));
const matrix = JSON.parse(readFileSync(join(ROOT, MATRIX_PATH), "utf8"));
const problems = [];

function walk(dir, filter, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, filter, found);
    else if (filter(full)) found.push(full);
  }
  return found;
}

function marketingRoutes(dir) {
  const routes = new Set();
  const visit = (current) => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry);
      if (statSync(full).isDirectory()) visit(full);
      else if (entry === "page.tsx") {
        const rel = relative(join(ROOT, MARKETING_APP_DIR), current).replaceAll("\\", "/");
        if (!rel.split("/").some((part) => part.startsWith("["))) {
          routes.add(rel === "" || rel === "." ? "/" : `/${rel}`);
        }
      }
    }
  };
  visit(dir);
  return routes;
}

const consoleRoutes = new Set(matrix.destinations.map((entry) => entry.route));
const marketing = marketingRoutes(join(ROOT, MARKETING_APP_DIR));
const extraPlatformRoutes = new Set(["/login", "/onboarding"]);

const frames = map.frames ?? [];
const external = map.externalFrames ?? [];
const seenFrames = new Set();
const designedDestinations = new Map();
for (const frame of frames) {
  if (typeof frame.id !== "string" || frame.id.length === 0) problems.push("frame without an id");
  if (seenFrames.has(frame.id)) problems.push(`${frame.id}: duplicate frame id`);
  seenFrames.add(frame.id);
  if (!Array.isArray(frame.destinations) || frame.destinations.length === 0) {
    problems.push(`${frame.id}: no destinations`);
    continue;
  }
  for (const route of frame.destinations) {
    if (frame.app === "marketing") {
      if (!marketing.has(route)) problems.push(`${frame.id}: ${route} is not a marketing page`);
    } else if (!consoleRoutes.has(route) && !extraPlatformRoutes.has(route)) {
      problems.push(`${frame.id}: ${route} is not a Console route`);
    }
    const list = designedDestinations.get(route) ?? [];
    list.push(frame.id);
    designedDestinations.set(route, list);
  }
}
for (const frame of external) {
  if (seenFrames.has(frame.id)) problems.push(`${frame.id}: listed both as scoped and external`);
  seenFrames.add(frame.id);
  if (typeof frame.reason !== "string" || frame.reason.trim().length === 0) {
    problems.push(`${frame.id}: external frame needs a reason`);
  }
}

// Applied frames must carry their marker in the owning application.
const codeRoots = { platform: "apps/platform", marketing: "apps/marketing", "agentic-home": "apps/agentic-home" };
const applied = map.appliedInCode ?? [];
for (const entry of applied) {
  const frame = frames.find((candidate) => candidate.id === entry.frame);
  if (!frame) problems.push(`${entry.frame}: applied marker for an unknown frame`);
  const root = join(ROOT, codeRoots[entry.app ?? frame?.app ?? "platform"] ?? "apps/platform");
  const matches = walk(root, (file) => /\.(tsx|ts)$/.test(file) && !file.includes(".test."))
    .filter((file) => readFileSync(file, "utf8").includes(`data-uxpilot-frame="${entry.frame}"`));
  if (matches.length === 0) problems.push(`${entry.frame}: marker ${entry.marker} not found in ${relative(ROOT, root)}`);
}

// Coverage of Console destinations and the design backlog, grouped by navigation group.
const backlog = {};
const backlogEntries = [];
let designed = 0;
for (const entry of matrix.destinations) {
  if (designedDestinations.has(entry.route)) {
    designed += 1;
    continue;
  }
  backlog[entry.group] = [...(backlog[entry.group] ?? []), entry.route];
  backlogEntries.push({
    route: entry.route,
    label: entry.label,
    group: entry.group,
    module: entry.module,
    binding: entry.binding,
    blocking: entry.blocking,
  });
}

if (problems.length > 0) {
  console.error("✗ design coverage invalid:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const backlogCount = backlogEntries.length;
const backlogDoc = {
  version: "platform-design-backlog.v1",
  source: { map: MAP_PATH, matrix: MATRIX_PATH },
  counts: { destinations: matrix.destinations.length, designed, backlog: backlogCount, frames: frames.length, appliedInCode: applied.length, externalFrames: external.length },
  designedDestinations: Object.fromEntries([...designedDestinations.entries()].sort(([a], [b]) => a.localeCompare(b))),
  backlog: backlogEntries.sort((a, b) => a.group.localeCompare(b.group) || a.route.localeCompare(b.route)),
};
const serialized = `${JSON.stringify(backlogDoc, null, 2)}\n`;
if (process.argv.includes("--write")) {
  writeFileSync(join(ROOT, BACKLOG_PATH), serialized);
  console.log(`${BACKLOG_PATH} — written`);
} else if (process.argv.includes("--check")) {
  if (!existsSync(join(ROOT, BACKLOG_PATH)) || readFileSync(join(ROOT, BACKLOG_PATH), "utf8") !== serialized) {
    console.error(`${BACKLOG_PATH} is stale — run pnpm audit:design-coverage`);
    process.exit(1);
  }
}
console.log(
  `✓ design coverage valid — ${frames.length} scoped frames (${applied.length} applied in code), ` +
    `${external.length} external frames; ${designed}/${matrix.destinations.length} Console destinations designed, ` +
    `${backlogCount} in the design backlog`
);
for (const [group, routes] of Object.entries(backlog).sort()) {
  console.log(`  backlog · ${group}: ${routes.length}`);
}
