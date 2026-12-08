#!/usr/bin/env node
/**
 * Internal link integrity for the customer frontends.
 *
 * Every literal in-app destination in source must resolve to a Next.js page or route handler
 * (dynamic segments allowed), to a declared redirect in the app's next.config, or to a
 * dynamically matched route. Catches dead nav links, drilldowns and redirect targets before
 * they ship.
 *
 *   node scripts/validate/check-internal-links.mjs
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const APPS = [
  "apps/platform",
  "apps/marketing",
  "apps/admin",
  "apps/agentic-home",
  "apps/spine-fabric",
  "apps/docs",
];

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function walk(dir, filter, found = []) {
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, filter, found);
    else if (filter(full)) found.push(full);
  }
  return found;
}

function routeTargets(appDir) {
  const routes = new Set();
  const appRoot = join(appDir, "app");
  for (const file of walk(appRoot, (full) =>
    /(?:^|[\\/])(page|route)\.(tsx|ts|js|jsx)$/.test(full)
  )) {
    const rel = relative(appRoot, file)
      .replaceAll("\\", "/")
      .replace(/(^|\/)(page|route)\.(tsx|ts|js|jsx)$/, "");
    const segments = rel
      .split("/")
      .filter((part) => part.length > 0 && !(part.startsWith("(") && part.endsWith(")")));
    routes.add(segments.length === 0 ? "/" : `/${segments.join("/")}`);
  }
  return routes;
}

function redirectTargets(appDir) {
  const sources = new Set();
  const legacy = join(appDir, "lib", "legacy-platform-redirects.json");
  if (existsSync(legacy)) {
    const table = readJson(legacy);
    for (const [key, value] of Object.entries(table)) {
      if (key === "root" || key === "apiKeys") sources.add(value[0]);
      else if (key === "retired") for (const source of Object.keys(value)) sources.add(source);
      else if (key === "sections")
        for (const section of Object.keys(value)) sources.add(`/platform/${section}`);
    }
  }
  for (const config of ["next.config.mjs", "next.config.js", "next.config.ts"]) {
    const file = join(appDir, config);
    if (!existsSync(file)) continue;
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/source:\s*"([^"]+)"/g)) sources.add(match[1]);
  }
  return sources;
}

function matchesPath(href, routes) {
  const path = href.split("?")[0].split("#")[0];
  if (!path.startsWith("/")) return true;
  if (path.includes("${")) return true;
  for (const route of routes) {
    if (route === path) return true;
    const routeParts = route.split("/");
    const pathParts = path.split("/");
    if (
      routeParts.length === pathParts.length &&
      routeParts.every((part, index) => part === pathParts[index] || part.startsWith("["))
    ) {
      return true;
    }
    for (let index = 0; index < routeParts.length; index += 1) {
      const part = routeParts[index];
      if (
        (part.startsWith("[[") || part.startsWith("[...")) &&
        pathParts.slice(0, index).join("/") === routeParts.slice(0, index).join("/")
      ) {
        return true;
      }
    }
  }
  return false;
}

const LINK_PATTERNS = [
  /href="(\/[^"]*)"/g,
  /href=\{"(\/[^"]*)"\}/g,
  /redirect\("(\/[^"]*)"\)/g,
  /router\.push\("(\/[^"]*)"\)/g,
];
const TEMPLATE_PATTERNS = [/href=\{`(\/[^`$]*)\$\{/g, /redirect\(`(\/[^`$]*)\$\{/g];

const problems = [];
for (const app of APPS) {
  const appDir = join(ROOT, app);
  if (!existsSync(join(appDir, "app"))) continue;
  const targets = new Set([...routeTargets(appDir), ...redirectTargets(appDir)]);
  const files = walk(appDir, (full) => /\.(tsx|ts|js|jsx)$/.test(full) && !full.includes(".test."));
  let checked = 0;
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const pattern of LINK_PATTERNS) {
      for (const match of source.matchAll(pattern)) {
        checked += 1;
        const href = match[1];
        if (!matchesPath(href, targets))
          problems.push(`${relative(ROOT, file)}: ${href} does not resolve`);
      }
    }
    for (const pattern of TEMPLATE_PATTERNS) {
      for (const match of source.matchAll(pattern)) {
        checked += 1;
        if (!matchesPath(`${match[1]}x`, targets))
          problems.push(`${relative(ROOT, file)}: ${match[1]}${"${...}"} does not resolve`);
      }
    }
  }
  console.log(`${app}: ${targets.size} targets, ${checked} links checked`);
}

if (problems.length > 0) {
  console.error("\n✗ internal links unresolved:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("✓ internal links resolve across the customer frontends");
