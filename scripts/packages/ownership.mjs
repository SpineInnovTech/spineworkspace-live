#!/usr/bin/env node
/**
 * Package ownership metadata for the integration / MCP / SDK estate.
 *
 * Scans `packages/*` and records, per package: canonical identity, responsibility, real importers, runtime
 * consumers, tests, distribution and lifecycle classification. It reads the repository; it does not query any
 * runtime and never claims a package is deployed.
 *
 *   node scripts/packages/ownership.mjs           write config/packages/ownership.json + docs/architecture/package-ownership.md
 *   node scripts/packages/ownership.mjs --check    fail when the committed artefacts are stale
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const JSON_PATH = "config/packages/ownership.json";
export const DOC_PATH = "docs/architecture/package-ownership.md";

const RETIRED = new Set(["spineworkspace-mcp-tool-connector"]);

/** Files that import a package by name, outside that package's own directory. */
export function importerCount(name, root = ROOT) {
  const needle = new RegExp(`(from|require\\()\\s*["']${name.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&")}["'/]`);
  let count = 0;
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry === "node_modules" || entry === "dist" || entry === ".next" || entry === ".turbo" || entry === ".git") continue;
      const full = path.join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (/\.(ts|tsx|mjs)$/.test(entry) && !full.includes(`${path.sep}packages${path.sep}${name.split("/")[1] ?? ""}${path.sep}`)) {
        try {
          if (needle.test(readFileSync(full, "utf8"))) count += 1;
        } catch {
          /* unreadable file is not an importer */
        }
      }
    }
  };
  walk(path.join(root, "apps"));
  walk(path.join(root, "services"));
  walk(path.join(root, "packages"));
  return count;
}

/** package.json files outside the package that declare it as a dependency. */
export function declaredByCount(name, root = ROOT) {
  let count = 0;
  for (const scope of ["apps", "services", "packages"]) {
    for (const entry of readdirSync(path.join(root, scope))) {
      const file = path.join(root, scope, entry, "package.json");
      if (!existsSync(file)) continue;
      try {
        const json = JSON.parse(readFileSync(file, "utf8"));
        const deps = { ...(json.dependencies ?? {}), ...(json.devDependencies ?? {}), ...(json.peerDependencies ?? {}) };
        if (deps[name]) count += 1;
      } catch {
        /* an unreadable package.json is not a dependent */
      }
    }
  }
  return count;
}

function classify(dir, pkg, importers, declaredBy) {
  const short = dir;
  if (RETIRED.has(short) || existsSync(path.join(ROOT, "packages", short, "RETIRED.md"))) return "retired";
  if (existsSync(path.join(ROOT, "packages", short, "wrangler.toml"))) return "runtime-implementation";
  if (short === "descope-mcp") return "validation-tooling";
  if (pkg.bin) return "build-tooling";
  if (/contracts?$/.test(short) || /-contracts$/.test(short)) return "contract-package";
  if (short === "connectors" || short === "connector-utils") return "provider-adapter";
  if (short === "sdk" || short === "gateway-sdk") return "sdk";
  if (short === "integration-tests") return "validation-tooling";
  return importers > 0 || declaredBy > 0 ? "shared-library" : "unused";
}

function tests(dir) {
  let count = 0;
  const walk = (p) => {
    for (const entry of readdirSync(p)) {
      if (entry === "node_modules" || entry === "dist" || entry === ".turbo") continue;
      const full = path.join(p, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.test\.(ts|tsx|mjs)$/.test(entry)) count += 1;
    }
  };
  walk(path.join(ROOT, "packages", dir));
  return count;
}

export function buildOwnership(root = ROOT) {
  const base = path.join(root, "packages");
  const packages = readdirSync(base)
    .filter((dir) => existsSync(path.join(base, dir, "package.json")))
    .map((dir) => {
      const pkg = JSON.parse(readFileSync(path.join(base, dir, "package.json"), "utf8"));
      const importers = importerCount(pkg.name, root);
      const declaredBy = declaredByCount(pkg.name, root);
      return {
        id: dir,
        name: pkg.name,
        path: `packages/${dir}`,
        responsibility: pkg.description ?? null,
        version: pkg.version ?? null,
        private: pkg.private === true,
        importers,
        declaredBy,
        runtime: existsSync(path.join(base, dir, "wrangler.toml")) ? "worker-config-present" : "library",
        tests: tests(dir),
        classification: classify(dir, pkg, importers, declaredBy),
        lifecycle: RETIRED.has(dir) ? "retired" : existsSync(path.join(base, dir, "RETIRED.md")) ? "retired" : "active",
        distribution: pkg.private === true ? "private" : "public",
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
  return { schema: "spineworkspace.package-ownership.v1", generatedFrom: "packages/*/package.json + importer scan", packages };
}

export function renderDoc(data) {
  const counts = data.packages.reduce((acc, pkg) => ((acc[pkg.classification] = (acc[pkg.classification] ?? 0) + 1), acc), {});
  const lines = [
    "# Package ownership",
    "",
    "Generated by `scripts/packages/ownership.mjs` from `packages/*/package.json` plus a real importer scan.",
    "It records what the repository contains and who imports it; it says nothing about deployment.",
    "Regenerate with `pnpm ownership:packages`; `pnpm check:ownership:packages` fails when this file is stale.",
    "",
    `**${data.packages.length} packages** — ` +
      Object.entries(counts)
        .sort()
        .map(([kind, n]) => `${n} ${kind}`)
        .join(", "),
    "",
    "| Package | Name | Class | Importers | Declared by | Tests | Runtime | Distribution |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const pkg of data.packages) {
    lines.push(
      `| \`${pkg.id}\` | \`${pkg.name}\` | ${pkg.classification} | ${pkg.importers} | ${pkg.declaredBy} | ${pkg.tests} | ${pkg.runtime} | ${pkg.distribution} |`,
    );
  }
  lines.push("", "## Reading the classes", "");
  lines.push(
    "- **contract-package** — types and validators other packages compile against; no runtime of its own.",
    "- **provider-adapter / sdk** — consumed by apps, services or external consumers.",
    "- **shared-library** — imported by product code but not a runtime unit.",
    "- **validation-tooling** — used by gates and smoke scripts, not by product runtime.",
    "- **runtime-implementation** — carries a `wrangler.toml`; still needs an owner and release decision.",
    "- **retired** — kept for history; guarded by `scripts/validate/retired-packages.test.mjs`.",
    "- **unused** — no importer and no runtime. Not automatically dead: review before removing.",
    "",
  );
  return lines.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const data = buildOwnership();
  const json = `${JSON.stringify(data, null, 2)}\n`;
  const doc = renderDoc(data);
  const targets = [
    [JSON_PATH, json],
    [DOC_PATH, doc],
  ];
  if (process.argv.includes("--check")) {
    for (const [rel, expected] of targets) {
      if (!existsSync(path.join(ROOT, rel)) || readFileSync(path.join(ROOT, rel), "utf8") !== expected) {
        console.error(`${rel} is stale — run node scripts/packages/ownership.mjs`);
        process.exit(1);
      }
    }
    console.log(`${JSON_PATH} and ${DOC_PATH} — OK (${data.packages.length} packages)`);
  } else {
    for (const [rel, content] of targets) {
      mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true });
      writeFileSync(path.join(ROOT, rel), content);
      console.log(`${rel} — written`);
    }
  }
}
