#!/usr/bin/env node
/**
 * File-level codebase MAP.
 *
 * Builds the real import graph and reports what neither package.json nor a route
 * table can show: which INDIVIDUAL files are reachable, which are orphaned, and
 * where the same concept is implemented more than once.
 *
 * This is a MAPPING tool, not a cleanup tool. It deletes nothing and recommends
 * nothing. "Orphaned" means "no resolvable static or literal dynamic import" —
 * a file reached only through a runtime-constructed path (string-keyed registry,
 * template-literal import) will appear orphaned but may be live. Confirm with a
 * dynamic-reference pass before acting on any row.
 *
 * Usage: node scripts/map-codebase.mjs [repoRoot]
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname, basename, dirname, resolve as pres } from "node:path";

const ROOT = process.argv[2] || process.cwd();
const SCOPES = ["apps/web/src", "services", "packages"];
const EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);
const SKIP =
  /(node_modules|\.next|\.wrangler|\.turbo|dist|build|coverage|\.git|web-backup|web\.old|web-frontend-reference|\.pnpm-store)/;

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (SKIP.test(p)) continue;
    if (e.isDirectory()) walk(p, out);
    else if (EXT.has(extname(e.name))) out.push(p);
  }
  return out;
}

// map workspace package name -> directory, so @integratewise/* imports resolve
const WORKSPACE = new Map();
for (const base of ["packages", "services", "apps", "packages/connectors"]) {
  const d = join(ROOT, base);
  if (!existsSync(d)) continue;
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const pj = join(d, e.name, "package.json");
    if (!existsSync(pj)) continue;
    try {
      const name = JSON.parse(readFileSync(pj, "utf8")).name;
      if (name) WORKSPACE.set(name, join(base, e.name));
    } catch {}
  }
}

const files = [];
for (const s of SCOPES) {
  const d = join(ROOT, s);
  if (existsSync(d)) walk(d, files);
}

const rel = (f) => relative(ROOT, f);
const meta = new Map(); // relpath -> {loc, imports:Set, inbound:0}

const IMPORT_RE =
  /(?:^|\s)(?:import|export)\s+(?:[\s\S]*?from\s+)?["']([^"']+)["']|require\(["']([^"']+)["']\)|import\(["']([^"']+)["']\)/g;

for (const f of files) {
  const text = readFileSync(f, "utf8");
  const loc = text.split("\n").length;
  const imports = new Set();
  let m;
  IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(text))) {
    const spec = m[1] || m[2] || m[3];
    if (spec) imports.add(spec);
  }
  meta.set(rel(f), { loc, imports, inbound: 0, text });
}

// resolve a specifier from an importing file to a repo file
const CANDIDATES = (base) => [
  base,
  base + ".ts",
  base + ".tsx",
  base + ".js",
  base + ".jsx",
  base + ".mjs",
  join(base, "index.ts"),
  join(base, "index.tsx"),
  join(base, "index.js"),
];

function resolveSpec(fromRel, spec) {
  let baseAbs = null;
  if (spec.startsWith(".")) {
    baseAbs = pres(join(ROOT, dirname(fromRel)), spec);
  } else if (spec.startsWith("@/")) {
    // apps/web alias
    baseAbs = join(ROOT, "apps/web/src", spec.slice(2));
  } else if (WORKSPACE.size) {
    // workspace package: @scope/name[/subpath] -> <pkgDir>/src/<subpath>
    const m = spec.match(/^(@[^/]+\/[^/]+|[^@][^/]*)(?:\/(.+))?$/);
    const dir = m && WORKSPACE.get(m[1]);
    if (!dir) return null;
    const sub = m[2] ? m[2] : "index";
    baseAbs = join(ROOT, dir, "src", sub);
    for (const c of CANDIDATES(baseAbs)) {
      const r = relative(ROOT, c);
      if (meta.has(r)) return r;
    }
    baseAbs = join(ROOT, dir, sub);
  } else return null;
  for (const c of CANDIDATES(baseAbs)) {
    const r = relative(ROOT, c);
    if (meta.has(r)) return r;
  }
  return null;
}

for (const [f, m] of meta) {
  for (const spec of m.imports) {
    const target = resolveSpec(f, spec);
    if (target && target !== f) meta.get(target).inbound++;
  }
}

// ---- entry points are legitimately un-imported
const isEntry = (f) =>
  /(^|\/)(index|main)\.(ts|tsx|js|mjs)$/.test(f) ||
  /\.test\.|\.spec\./.test(f) ||
  /apps\/web\/src\/app\/.*\/(page|layout|route|loading|error|template)\.tsx?$/.test(f) ||
  /apps\/web\/src\/(main|App)\.tsx?$/.test(f) ||
  /\/(middleware|instrumentation)\.ts$/.test(f);

const all = [...meta.entries()];
const orphans = all.filter(([f, m]) => m.inbound === 0 && !isEntry(f));

const totalLoc = all.reduce((a, [, m]) => a + m.loc, 0);
const orphanLoc = orphans.reduce((a, [, m]) => a + m.loc, 0);

console.log("═══ FILE-LEVEL EXCAVATION ═══\n");
console.log(`source files: ${all.length}   total lines: ${totalLoc.toLocaleString()}`);
console.log(
  `ORPHANED (zero inbound imports, not an entry point): ${orphans.length} files, ${orphanLoc.toLocaleString()} lines  (${((orphanLoc / totalLoc) * 100).toFixed(1)}% of code)\n`
);

// orphans grouped by top-level area
const byArea = {};
for (const [f, m] of orphans) {
  const area = f.split("/").slice(0, 3).join("/");
  byArea[area] = byArea[area] || { n: 0, loc: 0 };
  byArea[area].n++;
  byArea[area].loc += m.loc;
}
console.log("── orphans by area (top 20) ──");
Object.entries(byArea)
  .sort((a, b) => b[1].loc - a[1].loc)
  .slice(0, 20)
  .forEach(([a, v]) =>
    console.log(`  ${String(v.n).padStart(4)} files  ${String(v.loc).padStart(7)} loc  ${a}`)
  );

console.log("\n── 25 largest orphaned files (dead weight) ──");
orphans
  .sort((a, b) => b[1].loc - a[1].loc)
  .slice(0, 25)
  .forEach(([f, m]) => console.log(`  ${String(m.loc).padStart(6)} loc  ${f}`));

// duplicate basenames = competing implementations
const byBase = {};
for (const [f, m] of all) {
  const b = basename(f).replace(/\.(ts|tsx|js|jsx|mjs)$/, "");
  if (/^(index|main|types|utils|constants|helpers)$/.test(b)) continue;
  byBase[b] = byBase[b] || [];
  byBase[b].push({ f, loc: m.loc, inbound: m.inbound });
}
const dupes = Object.entries(byBase).filter(([, v]) => v.length > 1);
console.log(`\n── COMPETING IMPLEMENTATIONS: ${dupes.length} basenames exist in >1 place ──`);
dupes
  .sort((a, b) => b[1].reduce((x, y) => x + y.loc, 0) - a[1].reduce((x, y) => x + y.loc, 0))
  .slice(0, 20)
  .forEach(([b, v]) => {
    console.log(`  ${b}  (${v.length} copies)`);
    v.sort((x, y) => y.loc - x.loc).forEach((x) =>
      console.log(
        `      ${String(x.loc).padStart(5)} loc  in:${String(x.inbound).padStart(3)}  ${x.f}`
      )
    );
  });

// hotspots
console.log("\n── 15 largest files overall (complexity hotspots) ──");
all
  .sort((a, b) => b[1].loc - a[1].loc)
  .slice(0, 15)
  .forEach(([f, m]) =>
    console.log(`  ${String(m.loc).padStart(6)} loc  in:${String(m.inbound).padStart(3)}  ${f}`)
  );

// unfinished / synthetic markers, per file
const MARK = [
  ["mock", /\bmock(ed|Data|Platform|Adapter)?\b/i],
  ["stub", /\bstub\b/i],
  ["TODO/FIXME", /\b(TODO|FIXME|HACK)\b/],
  ["not-implemented", /not (yet )?(implemented|wired)|Not implemented/i],
  ["hardcoded", /hardcod/i],
  ["placeholder", /placeholder/i],
];
const marked = {};
for (const [f, m] of all) {
  for (const [name, re] of MARK) {
    if (re.test(m.text)) {
      marked[name] = marked[name] || [];
      marked[name].push(f);
    }
  }
}
console.log("\n── unfinished / synthetic markers (files containing) ──");
for (const [name, list] of Object.entries(marked)) {
  console.log(`  ${name.padEnd(16)} ${list.length} files`);
}
