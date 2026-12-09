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
const SCREEN_INDEX_PATH = "docs/operations/ux-pilot-screen-index.json";
const MARKETING_APP_DIR = "apps/marketing/app";

const map = JSON.parse(readFileSync(join(ROOT, MAP_PATH), "utf8"));
const matrix = JSON.parse(readFileSync(join(ROOT, MATRIX_PATH), "utf8"));
const problems = [];

const generatedDirectories = new Set([
  "node_modules", ".next", ".open-next", ".wrangler", ".turbo", "dist", "coverage", "test-results",
]);

function walk(dir, filter, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory() && !generatedDirectories.has(entry.name)) walk(full, filter, found);
    else if (entry.isFile() && filter(full)) found.push(full);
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
const extraPlatformRoutes = new Set(["/login", "/onboarding", "/usage"]);
const screenIndex = JSON.parse(readFileSync(join(ROOT, SCREEN_INDEX_PATH), "utf8"));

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
const markerFilesByRoot = new Map();
for (const entry of applied) {
  const frame = frames.find((candidate) => candidate.id === entry.frame);
  if (!frame) problems.push(`${entry.frame}: applied marker for an unknown frame`);
  const root = join(ROOT, codeRoots[entry.app ?? frame?.app ?? "platform"] ?? "apps/platform");
  const markerValue = entry.markerValue ?? entry.frame;
  if (!markerFilesByRoot.has(root)) {
    const index = new Map();
    for (const file of walk(root, (file) => /\.(tsx|ts)$/.test(file) && !file.includes(".test."))) {
      for (const [, marker] of readFileSync(file, "utf8").matchAll(/data-uxpilot-frame="([^"]+)"/g)) {
        if (!index.has(marker)) index.set(marker, new Set());
        index.get(marker).add(file);
      }
    }
    markerFilesByRoot.set(root, index);
  }
  const matches = markerFilesByRoot.get(root).get(markerValue) ?? new Set();
  if (matches.size === 0) problems.push(`${entry.frame}: marker ${entry.marker} not found in ${relative(ROOT, root)}`);
  for (const route of entry.routePages ?? []) {
    const routeFile = join(root, "app", "(shell)", route.slice(1), "page.tsx");
    if (!frame?.destinations?.includes(route) || !matches.has(routeFile)) {
      problems.push(`${entry.frame}: ${route} does not own the declared page marker`);
    }
  }
}

// The 59-screen program from the FINAL master prompt: unique numbering, shells, destinations,
// and frame references that resolve to the approved freeze.
const knownFrames = new Set([...frames.map((frame) => frame.id), ...external.map((frame) => frame.id)]);
const programScreens = screenIndex.screens ?? [];
const seenScreens = new Set();
for (const screen of programScreens) {
  if (!Number.isInteger(screen.screen) || screen.screen < 1 || screen.screen > 59) problems.push(`screen ${screen.screen}: number outside 1..59`);
  if (seenScreens.has(screen.screen)) problems.push(`screen ${screen.screen}: duplicate number`);
  seenScreens.add(screen.screen);
  if (!["outside", "global", "agentic", "operator"].includes(screen.shell)) problems.push(`screen ${screen.screen}: unknown shell ${JSON.stringify(screen.shell)}`);
  if (screen.frame !== null && screen.frame !== undefined && !knownFrames.has(screen.frame)) problems.push(`screen ${screen.screen}: frame ${screen.frame} is not in the approved freeze map`);
  if (!screen.frame && (typeof screen.designGap !== "string" || !screen.designGap.trim())) problems.push(`screen ${screen.screen}: missing frame needs a design gap`);
  for (const reference of screen.subviewFrames ?? []) {
    const frame = frames.find(({ id }) => id === reference);
    if (!frame?.destinations.some((route) => screen.destinations?.some((destination) => destination.route === route && destination.app === frame.app))) {
      problems.push(`screen ${screen.screen}: subview frame ${reference} has no matching destination`);
    }
  }
  for (const destination of screen.destinations ?? []) {
    if (destination.app === "platform") {
      if (!consoleRoutes.has(destination.route) && !extraPlatformRoutes.has(destination.route)) problems.push(`screen ${screen.screen}: ${destination.route} is not a Console route`);
    } else if (destination.app === "workspace") {
      if (!/^\/workspace(?:\/|$)/.test(destination.route)) problems.push(`screen ${screen.screen}: ${destination.route} is not a workspace path`);
    } else if (destination.app !== "operator") {
      problems.push(`screen ${screen.screen}: unknown destination app ${JSON.stringify(destination.app)}`);
    }
  }
}
if (programScreens.length !== 59) problems.push(`screen index must contain 59 screens, found ${programScreens.length}`);
const framedScreens = programScreens.filter((screen) => screen.frame).length;
const plannedScreens = programScreens.filter((screen) => (screen.destinations ?? []).length === 0).length;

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
console.log(
  `  program · ${programScreens.length} screens in the FINAL index: ${framedScreens} with an approved frame, ` +
    `${programScreens.length - framedScreens} awaiting a frame (${plannedScreens} without a routed Console destination)`
);
for (const [group, routes] of Object.entries(backlog).sort()) {
  console.log(`  backlog · ${group}: ${routes.length}`);
}
