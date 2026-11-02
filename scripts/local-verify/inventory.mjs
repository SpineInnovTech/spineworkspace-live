#!/usr/bin/env node
// Phase A — component inventory. Walks apps/, services/ and packages/ and
// extracts deployable facts from package.json, wrangler.toml and migrations.
// Read-only: never modifies the components it inspects.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const groups = ["apps", "services", "packages"];

const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};

const parseWrangler = (path) => {
  if (!existsSync(path)) return null;
  const text = readFileSync(path, "utf8");
  const grab = (pattern) => {
    const match = text.match(pattern);
    return match ? match[1].trim() : null;
  };
  const bindings = [];
  for (const section of text.matchAll(/^\[\[?([a-zA-Z0-9_.-]+)\]?\]/gm)) {
    bindings.push(section[1]);
  }
  return {
    name: grab(/^name\s*=\s*"([^"]+)"/m),
    main: grab(/^main\s*=\s*"([^"]+)"/m),
    compatibilityDate: grab(/^compatibility_date\s*=\s*"([^"]+)"/m),
    bindings: [...new Set(bindings)],
    routes: [...text.matchAll(/pattern\s*=\s*"([^"]+)"/g)].map((m) => m[1]),
  };
};

const listDirs = (group) => {
  const base = join(root, group);
  if (!existsSync(base)) return [];
  return readdirSync(base)
    .filter((entry) => statSync(join(base, entry)).isDirectory() && !entry.startsWith("."))
    .map((entry) => join(base, entry));
};

const components = [];
for (const group of groups) {
  for (const dir of listDirs(group)) {
    const pkg = readJson(join(dir, "package.json"));
    const wrangler = parseWrangler(join(dir, "wrangler.toml"));
    const migrationsDir = join(dir, "migrations");
    const migrations = existsSync(migrationsDir)
      ? readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort()
      : [];
    const rel = relative(root, dir);
    const scripts = pkg?.scripts ?? {};
    const port =
      (scripts.dev ?? scripts.start ?? "").match(/(?:--port|-p)\s*(\d{4,5})/)?.[1] ??
      (scripts.dev ?? "").match(/PORT=(\d{4,5})/)?.[1] ??
      null;
    components.push({
      path: rel,
      name: pkg?.name ?? null,
      private: pkg?.private ?? null,
      runtime: wrangler ? "cloudflare-worker" : scripts.dev?.includes("next") ? "nextjs" : pkg ? "node" : "unknown",
      entry: wrangler?.main ?? pkg?.main ?? null,
      workerName: wrangler?.name ?? null,
      bindings: wrangler?.bindings ?? [],
      routes: wrangler?.routes ?? [],
      scripts: Object.fromEntries(
        ["dev", "build", "start", "test", "typecheck", "lint", "deploy"].filter((k) => scripts[k]).map((k) => [k, scripts[k]])
      ),
      port,
      migrations,
      dependencyCount: Object.keys(pkg?.dependencies ?? {}).length + Object.keys(pkg?.devDependencies ?? {}).length,
      workspaceDeps: Object.keys(pkg?.dependencies ?? {}).filter((d) => d.startsWith("@spineworkspace/") || d.startsWith("@spine/")),
    });
  }
}

const summary = {
  generatedAt: new Date().toISOString(),
  totals: {
    apps: components.filter((c) => c.path.startsWith("apps/")).length,
    services: components.filter((c) => c.path.startsWith("services/")).length,
    packages: components.filter((c) => c.path.startsWith("packages/")).length,
    workers: components.filter((c) => c.runtime === "cloudflare-worker").length,
    nextApps: components.filter((c) => c.runtime === "nextjs").length,
    withMigrations: components.filter((c) => c.migrations.length > 0).length,
    withTests: components.filter((c) => c.scripts.test).length,
  },
  components,
};

console.log(JSON.stringify(summary, null, 2));
