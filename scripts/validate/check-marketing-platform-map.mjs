#!/usr/bin/env node
/**
 * Marketing → Platform capability and availability audit.
 *
 * Every marketing page must be accounted for: a capability page (with destinations and an honest
 * availability state), an informational page with its reason, or a declared dynamic template.
 * A platform destination must be a Console route bound to its owner contract; a workspace
 * destination must stay on the workspace application. State definitions:
 *
 *   available   — generally available (requires deployment verification before use)
 *   preview     — implemented in source and bound; deployment and external acceptance unproven
 *   planned     — advertised, no operational destination exists yet
 *   restricted  — available only under an entitlement or administrator permission
 *   unsupported — not implemented; the page must state its boundary
 *
 *   node scripts/validate/check-marketing-platform-map.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const MAP_PATH = "apps/marketing/lib/platform-capability-map.json";
const CATALOGUE_PATH = "apps/platform/lib/navigation-catalog.ts";
const MARKETING_APP_DIR = "apps/marketing/app";

const problems = [];
const map = JSON.parse(readFileSync(join(ROOT, MAP_PATH), "utf8"));
const PLATFORM_PAGES = map.platformPages ?? {};
const MARKETING_PAGES = map.marketingPages ?? {};
const INFORMATIONAL = map.informationalPages ?? {};
const TEMPLATES = new Set(map.dynamicTemplates ?? []);
const STATES = new Set(["available", "preview", "planned", "restricted", "unsupported"]);

function pages(dir) {
  const staticRoutes = [];
  const templates = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      const found = pages(full);
      staticRoutes.push(...found.staticRoutes);
      templates.push(...found.templates);
    } else if (entry === "page.tsx") {
      const rel = relative(join(ROOT, MARKETING_APP_DIR), dir).replaceAll("\\", "/");
      const route = rel === "" || rel === "." ? "/" : `/${rel}`;
      if (route.split("/").some((part) => part.startsWith("[") )) templates.push(route);
      else staticRoutes.push(route);
    }
  }
  return { staticRoutes, templates };
}

const { staticRoutes, templates } = pages(join(ROOT, MARKETING_APP_DIR));
const capabilityEntries = new Map([
  ...Object.entries(PLATFORM_PAGES),
  ...Object.entries(MARKETING_PAGES),
]);
for (const route of staticRoutes) {
  if (capabilityEntries.has(route) || route in INFORMATIONAL) continue;
  problems.push(`${route}: marketing page is classified neither as a capability page nor as informational`);
}
for (const route of capabilityEntries.keys()) {
  if (!staticRoutes.includes(route)) problems.push(`${route}: capability entry has no marketing page`);
}
for (const route of Object.keys(INFORMATIONAL)) {
  if (!staticRoutes.includes(route)) problems.push(`${route}: informational entry has no marketing page`);
  if (typeof INFORMATIONAL[route] !== "string" || INFORMATIONAL[route].trim().length === 0) {
    problems.push(`${route}: informational entry needs a reason`);
  }
}
for (const template of templates) {
  if (!TEMPLATES.has(template)) problems.push(`${template}: dynamic marketing template is not declared`);
}
for (const template of TEMPLATES) {
  if (!templates.includes(template)) problems.push(`${template}: declared template has no route`);
}

// Console routes whose owner contract is bound in the navigation catalogue.
const catalogue = readFileSync(join(ROOT, CATALOGUE_PATH), "utf8");
const boundRoutes = new Set();
const routePattern = /route: "(\/[^"]*)"/g;
let match;
while ((match = routePattern.exec(catalogue))) {
  const window = catalogue.slice(match.index, match.index + 900);
  const nextRoute = window.indexOf('route: "', 10);
  const scope = nextRoute === -1 ? window : window.slice(0, nextRoute);
  const binding = /binding: "(bound|contract|unsupported)"/.exec(scope)?.[1];
  if (binding === "bound") boundRoutes.add(match[1]);
}

let destinations = 0;
let preview = 0;
for (const [page, entry] of capabilityEntries) {
  if (typeof entry.summary !== "string" || entry.summary.trim().length === 0) {
    problems.push(`${page}: missing summary`);
  }
  const availability = entry.availability;
  if (!availability || !STATES.has(availability.state)) {
    problems.push(`${page}: availability state must be one of ${[...STATES].join(", ")}`);
  } else {
    if (availability.state === "preview" || availability.state === "available") preview += 1;
    if (typeof availability.basis !== "string" || availability.basis.trim().length === 0) {
      problems.push(`${page}: availability needs a basis`);
    }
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
      // Admin-only destinations exist (e.g. /admin/security); availability carries the restriction.
      if (!boundRoutes.has(route)) problems.push(`${page}: ${route} is not a bound Console route`);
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
  console.error("✗ marketing capability and availability map invalid:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `✓ marketing capability and availability map valid — ${capabilityEntries.size} capability pages, ` +
    `${Object.keys(INFORMATIONAL).length} informational pages, ${TEMPLATES.size} templates, ` +
    `${destinations} destinations (${preview} preview/available), ${boundRoutes.size} bound Console routes checked`
);
