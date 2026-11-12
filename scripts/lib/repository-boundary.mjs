/**
 * Repository boundary: this repository is the Spine Intelligence Platform, and
 * product frontends (the SpineWorkspace Workbench, the public site) are its
 * customers. A product app may reach the platform only through the published
 * package surface, HTTPS APIs and MCP, and the platform never depends on a
 * product app (ADR-2026-11-12-03).
 *
 * The scan records every import-level exception as one ledger entry
 * (`rule`, `from`, `target`). The ledger is the extraction burn-down: the gate
 * requires the current scan to equal it exactly, so coupling can only change
 * together with a reviewed ledger change, and a removed coupling must be
 * struck from the ledger in the same change.
 *
 * Import-level facts only. Runtime dependencies (hosts, redirects), platform
 * logic inside product route handlers and release wiring are tracked in the
 * decision record, not here.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";

export const BOUNDARY_MANIFEST = "config/governance/repository-boundary.json";
export const BOUNDARY_LEDGER = "config/governance/repository-boundary-ledger.txt";

/** What each ledger rule means, in the order the report prints them. */
export const BOUNDARY_RULES = {
  declares: "a product app declares a workspace package outside the published surface",
  imports: "product source imports a workspace package outside the published surface",
  escapes: "product source reaches outside its own directory by relative path",
  inbound: "platform-side code imports a product app",
  surface: "a published-surface package is private or depends on a package outside the surface",
};

const SOURCE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/;
const SKIPPED_DIRECTORIES = new Set([
  "node_modules", "dist", "build", "out", "coverage", "storybook-static",
  ".next", ".open-next", ".wrangler", ".turbo", ".vercel", ".git",
]);
/** Workspace package roots, mirroring pnpm-workspace.yaml. */
const WORKSPACE_GLOBS = ["apps", "services", "packages", "packages/connectors", "tools", "tools/scripts"];
/**
 * A module specifier in an import, export-from, dynamic import or require.
 * A quote directly before the keyword means the text sits inside a string
 * (for example a checker that searches for import lines), so it is skipped.
 */
const SPECIFIER = /(?<!['"`\w$.])(?:from\s*|import\s*\(\s*|require\s*\(\s*|import\s+)["']([^"'\n]+)["']/g;

const toPosix = (path) => path.split(sep).join(posix.sep);

function walk(directory, files = []) {
  let entries;
  try {
    entries = readdirSync(directory);
  } catch {
    return files;
  }
  for (const entry of entries.sort()) {
    if (SKIPPED_DIRECTORIES.has(entry)) continue;
    const full = join(directory, entry);
    let stat;
    try {
      stat = statSync(full);
    } catch {
      continue;
    }
    if (stat.isDirectory()) walk(full, files);
    else if (stat.isFile() && SOURCE_FILE.test(entry)) files.push(full);
  }
  return files;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function specifiersOf(source) {
  const found = new Set();
  SPECIFIER.lastIndex = 0;
  for (let match = SPECIFIER.exec(source); match; match = SPECIFIER.exec(source)) found.add(match[1]);
  return [...found];
}

/** `@scope/name/sub/path` → `@scope/name`; `name/sub` → `name`. */
function packageNameOf(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

export function loadBoundaryManifest(root) {
  const manifest = readJson(join(root, BOUNDARY_MANIFEST));
  const productApps = Object.keys(manifest.productApps ?? {});
  if (manifest.schema !== "spineworkspace/repository-boundary/v1" || productApps.length === 0 ||
      !Array.isArray(manifest.publishedSurface) || !Array.isArray(manifest.platformScanRoots)) {
    throw new Error(`${BOUNDARY_MANIFEST} is not a valid repository-boundary manifest`);
  }
  for (const app of productApps) {
    if (!/^apps\/[a-z0-9-]+$/.test(app)) throw new Error(`${BOUNDARY_MANIFEST}: invalid product app path "${app}"`);
  }
  return { ...manifest, productAppPaths: productApps.sort() };
}

function workspacePackages(root) {
  const packages = new Map();
  for (const glob of WORKSPACE_GLOBS) {
    const base = join(root, glob);
    let entries;
    try {
      entries = readdirSync(base);
    } catch {
      continue;
    }
    for (const entry of entries.sort()) {
      const manifestPath = join(base, entry, "package.json");
      if (!existsSync(manifestPath)) continue;
      try {
        const json = readJson(manifestPath);
        if (typeof json.name === "string" && !packages.has(json.name)) {
          packages.set(json.name, { directory: toPosix(relative(root, join(base, entry))), json });
        }
      } catch {
        // An unreadable manifest declares no package.
      }
    }
  }
  return packages;
}

const within = (path, directory) => path === directory || path.startsWith(`${directory}/`);

/**
 * Scans the repository and returns every boundary exception.
 * @returns {{ entries: {rule: string, from: string, target: string}[] }}
 */
export function scanRepositoryBoundary(root, manifest = loadBoundaryManifest(root)) {
  const packages = workspacePackages(root);
  const surface = new Set(manifest.publishedSurface);
  const productApps = manifest.productAppPaths.filter((app) => existsSync(join(root, app)));
  const productNames = new Map();
  for (const [name, record] of packages) {
    if (productApps.includes(record.directory)) productNames.set(name, record.directory);
  }
  const seen = new Set();
  const entries = [];
  const add = (rule, from, target) => {
    const key = `${rule}\t${from}\t${target}`;
    if (!seen.has(key)) {
      seen.add(key);
      entries.push({ rule, from, target });
    }
  };
  const internal = (name, ownDirectory) => {
    const record = packages.get(name);
    return Boolean(record) && record.directory !== ownDirectory && !surface.has(name);
  };

  for (const app of productApps) {
    const appRoot = join(root, app);
    const manifestPath = join(appRoot, "package.json");
    if (existsSync(manifestPath)) {
      const json = readJson(manifestPath);
      for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
        for (const name of Object.keys(json[field] ?? {})) {
          if (internal(name, app)) add("declares", `${app}/package.json`, name);
        }
      }
    }
    for (const file of walk(appRoot)) {
      const from = toPosix(relative(root, file));
      for (const specifier of specifiersOf(readFileSync(file, "utf8"))) {
        if (specifier.startsWith(".")) {
          const target = toPosix(relative(root, resolve(dirname(file), specifier)));
          if (!within(target, app)) add("escapes", from, target);
        } else if (internal(packageNameOf(specifier), app)) {
          add("imports", from, packageNameOf(specifier));
        }
      }
    }
  }

  const platformFiles = [];
  for (const scanRoot of manifest.platformScanRoots) walk(join(root, scanRoot), platformFiles);
  for (const file of platformFiles) {
    const from = toPosix(relative(root, file));
    if (productApps.some((app) => within(from, app))) continue;
    for (const specifier of specifiersOf(readFileSync(file, "utf8"))) {
      if (specifier.startsWith(".")) {
        const target = toPosix(relative(root, resolve(dirname(file), specifier)));
        if (productApps.some((app) => within(target, app))) add("inbound", from, target);
      } else if (productNames.has(packageNameOf(specifier))) {
        add("inbound", from, packageNameOf(specifier));
      }
    }
  }

  for (const name of manifest.publishedSurface) {
    const record = packages.get(name);
    if (!record) {
      add("surface", name, "missing from the workspace");
      continue;
    }
    const from = `${record.directory}/package.json`;
    if (record.json.private === true) add("surface", from, "private");
    for (const field of ["dependencies", "peerDependencies", "optionalDependencies"]) {
      for (const dependency of Object.keys(record.json[field] ?? {})) {
        if (packages.has(dependency) && !surface.has(dependency)) add("surface", from, dependency);
      }
    }
  }

  entries.sort((a, b) => ledgerLine(a).localeCompare(ledgerLine(b)));
  return { entries };
}

export const ledgerLine = (entry) => `${entry.rule}\t${entry.from}\t${entry.target}`;

export function formatLedger(entries) {
  const header = [
    "# Repository boundary ledger (ADR-2026-11-12-03).",
    "# One line per remaining import-level exception: rule <TAB> from <TAB> target.",
    "# The architecture gate (R25) requires the repository to match this file exactly.",
    "# Delete a line when its coupling is removed. Adding a line needs a recorded decision.",
  ];
  return `${[...header, ...entries.map(ledgerLine).sort()].join("\n")}\n`;
}

export function parseLedger(text) {
  return text.split("\n").map((line) => line.trimEnd()).filter((line) => line && !line.startsWith("#"));
}

/** Compares a scan with the ledger: `added` is new coupling, `stale` is coupling already removed. */
export function compareWithLedger(entries, ledgerText) {
  const current = new Set(entries.map(ledgerLine));
  const recorded = new Set(parseLedger(ledgerText));
  return {
    added: [...current].filter((line) => !recorded.has(line)).sort(),
    stale: [...recorded].filter((line) => !current.has(line)).sort(),
  };
}

/** Counts for the report: per product app and rule, plus the platform-side totals. */
export function summarizeBoundary(entries, manifest) {
  const apps = Object.fromEntries(manifest.productAppPaths.map((app) => [app, { declares: 0, imports: 0, escapes: 0 }]));
  const packagesByApp = Object.fromEntries(manifest.productAppPaths.map((app) => [app, {}]));
  let inbound = 0;
  let surface = 0;
  const inboundFiles = new Set();
  for (const entry of entries) {
    if (entry.rule === "inbound") {
      inbound += 1;
      inboundFiles.add(entry.from);
    } else if (entry.rule === "surface") {
      surface += 1;
    } else {
      const app = manifest.productAppPaths.find((path) => within(entry.from, path));
      if (!app) continue;
      apps[app][entry.rule] += 1;
      if (entry.rule === "imports") packagesByApp[app][entry.target] = (packagesByApp[app][entry.target] ?? 0) + 1;
    }
  }
  return { apps, packagesByApp, inbound, inboundFiles: inboundFiles.size, surface, total: entries.length };
}

/** Violation lines for the architecture gate; empty when the repository matches its ledger. */
export function boundaryViolations(root) {
  const manifest = loadBoundaryManifest(root);
  const ledgerPath = join(root, BOUNDARY_LEDGER);
  if (!existsSync(ledgerPath)) return [`${BOUNDARY_LEDGER}: missing ledger`];
  const { added, stale } = compareWithLedger(scanRepositoryBoundary(root, manifest).entries, readFileSync(ledgerPath, "utf8"));
  const describe = (line) => {
    const [rule, from, target] = line.split("\t");
    return `${from} → ${target} (${rule}: ${BOUNDARY_RULES[rule] ?? "unknown rule"})`;
  };
  return [
    ...added.map((line) => `new coupling across the platform/product boundary: ${describe(line)}`),
    ...stale.map((line) => `coupling already removed; delete its ledger line: ${describe(line)}`),
  ];
}
