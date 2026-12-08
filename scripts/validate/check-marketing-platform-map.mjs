#!/usr/bin/env node
/**
 * Marketing → Platform capability audit.
 *
 * Every public marketing `/platform/*` page must name the Platform destinations that implement the
 * capabilities it advertises. A platform destination must be a Console route bound to its owner
 * contract in `apps/platform/lib/navigation-catalog.ts`; a workspace destination must stay on the
 * workspace application. Missing pages, unbound destinations or malformed routes fail the audit.
 *
 *   node scripts/validate/check-marketing-platform-map.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const MAP_PATH = "apps/marketing/lib/platform-capability-map.json";
const CATALOGUE_PATH = "apps/platform/lib/navigation-catalog.ts";
const MARKETING_PLATFORM_DIR = "apps/marketing/app/platform";

const problems = [];

const map = JSON.parse(readFileSync(join(ROOT, MAP_PATH), "utf8"));

function pages(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      found.push(...pages(full));
    } else if (entry === "page.tsx") {
      const route = `/${relative(join(ROOT, MARKETING_PLATFORM_DIR), dir).replaceAll("\\", "/")}`;
      found.push(route === "/." ? "/platform" : `/platform${route === "/" ? "" : route}`);
    }
  }
  return found;
}

const marketingPages = pages(join(ROOT, MARKETING_PLATFORM_DIR)).sort();
const mapped = Object.keys(map).sort();
for (const page of marketingPages) {
  if (!mapped.includes(page)) problems.push(`${page}: marketing page has no capability-map entry`);
}
for (const entry of mapped) {
  if (!marketingPages.includes(entry)) problems.push(`${entry}: capability-map entry has no marketing page`);
}

// Console routes whose owner contract is bound in the navigation catalogue.
const catalogue = readFileSync(join(ROOT, CATALOGUE_PATH), "utf8");
const boundRoutes = new Set();
const routePattern = /route: "(\/[^"]+)"/g;
let match;
while ((match = routePattern.exec(catalogue))) {
  const window = catalogue.slice(match.index, match.index + 900);
  const nextRoute = window.indexOf('route: "', 10);
  const scope = nextRoute === -1 ? window : window.slice(0, nextRoute);
  const binding = /binding: "(bound|contract|unsupported)"/.exec(scope)?.[1];
  if (binding === "bound") boundRoutes.add(match[1]);
}

let destinations = 0;
for (const [page, entry] of Object.entries(map)) {
  if (typeof entry.summary !== "string" || entry.summary.trim().length === 0) {
    problems.push(`${page}: missing summary`);
  }
  const list = Array.isArray(entry.destinations) ? entry.destinations : [];
  if (list.length === 0) problems.push(`${page}: no destinations`);
  const seen = new Set();
  for (const destination of list) {
    destinations += 1;
    const route = destination?.route;
    if (typeof route !== "string" || !route.startsWith("/") || route.includes("//")) {
      problems.push(`${page}: invalid destination route ${JSON.stringify(route)}`);
      continue;
    }
    if (seen.has(route)) problems.push(`${page}: duplicate destination ${route}`);
    seen.add(route);
    if (destination.app === "platform") {
      if (!boundRoutes.has(route)) {
        problems.push(`${page}: ${route} is not a bound Console route`);
      }
    } else if (destination.app === "workspace") {
      if (!/^\/workspace(?:\/|$)/.test(route)) {
        problems.push(`${page}: ${route} is not a workspace-application path`);
      }
    } else {
      problems.push(`${page}: ${route} names an unknown application ${JSON.stringify(destination.app)}`);
    }
  }
}

if (problems.length > 0) {
  console.error("✗ marketing platform capability map invalid:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `✓ marketing platform capability map valid — ${marketingPages.length} pages, ${destinations} destinations (${boundRoutes.size} bound Console routes checked)`
);
