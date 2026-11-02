#!/usr/bin/env node
/** Preserve-first inventory. Static edges are candidates, never runtime proof. */
import { existsSync, readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const readJson = path => existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
const entrypoints = [
  "wrangler.toml", "wrangler.jsonc", "src/index.ts", "src/index.tsx",
  "src/worker.ts", "app/page.tsx", "app/layout.tsx", "src/main.tsx",
];

export function auditComponentValue(root) {
  const baseline = readJson(join(root, "config/governance/component-value-inventory.json"));
  if (!baseline?.groups) throw Error("Missing component preservation baseline");
  const builds = readJson(join(root, "config/deployments/cloudflare-workers-builds.json"));
  const catalog = existsSync(join(root, "docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md"))
    ? readFileSync(join(root, "docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md"), "utf8") : "";
  const backlog = existsSync(join(root, "docs/engineering/CODEBASE_WIRING_BACKLOG.md"))
    ? readFileSync(join(root, "docs/engineering/CODEBASE_WIRING_BACKLOG.md"), "utf8") : "";
  const rows = [];
  const drift = [];
  const names = new Map();
  for (const group of ["apps", "services", "packages"]) {
    const dir = join(root, group);
    const actual = existsSync(dir)
      ? readdirSync(dir, { withFileTypes: true }).filter(x => x.isDirectory() && !x.name.startsWith(".")).map(x => x.name)
      : [];
    const expected = baseline.groups[group] ?? [];
    for (const component of expected) if (!actual.includes(component)) drift.push("missing component: " + group + "/" + component);
    for (const component of actual) if (!expected.includes(component)) drift.push("unregistered component: " + group + "/" + component);
    for (const component of expected.filter(x => actual.includes(x))) {
      const id = group + "/" + component;
      const pkg = readJson(join(root, id, "package.json"));
      const deps = [
        ...Object.keys(pkg?.dependencies ?? {}),
        ...Object.keys(pkg?.devDependencies ?? {}),
        ...Object.keys(pkg?.peerDependencies ?? {}),
      ];
      const entry = entrypoints.filter(e => existsSync(join(root, id, e)));
      const row = { id, packageName: pkg?.name ?? null, deps, entry, inbound: [], bindings: [],
        catalogReference: catalog.includes(id), backlogReference: backlog.includes(id),
        runtimeVerified: false, businessOutcomeVerified: false };
      if (row.packageName) names.set(row.packageName, id);
      rows.push(row);
    }
  }
  for (const source of rows) {
    for (const dep of source.deps) {
      const target = names.get(dep);
      if (target && target !== source.id) rows.find(x => x.id === target).inbound.push(source.id);
    }
  }
  for (const b of builds?.bindings ?? []) {
    const path = b.service === "web" ? "apps/web" : "services/" + b.service;
    const row = rows.find(x => x.id === path);
    if (row) row.bindings.push({ worker: b.worker, environment: b.environment, branch: b.branch });
  }
  for (const row of rows) {
    const evidenceCount = row.inbound.length + row.bindings.length + row.entry.length;
    row.status = evidenceCount ? "STATIC_REFERENCE_FOUND_NOT_RUNTIME_PROOF" : "NO_STATIC_REFERENCE_REVIEW_REQUIRED";
    row.next = row.status === "NO_STATIC_REFERENCE_REVIEW_REQUIRED"
      ? "Find dynamic caller or external host binding; preserve and complete wiring review"
      : "Verify caller, authority, provider readback, and business-value outcome";
    delete row.deps;
  }
  return {
    schema: "spineworkspace/component-value-audit/v1",
    warning: "Read-only static inventory; absence of static imports NEVER authorizes deletion",
    totals: {
      baseline: Object.values(baseline.groups).reduce((sum, a) => sum + a.length, 0),
      present: rows.length, drift: drift.length,
      candidatesForWiringReview: rows.filter(x => x.status === "NO_STATIC_REFERENCE_REVIEW_REQUIRED").length,
      runtimeVerifiedByThisAudit: 0,
    },
    drift, components: rows,
  };
}

function run() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const result = auditComponentValue(root);
  const folder = join(root, ".tmp/component-value-audit");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "report.json"), JSON.stringify(result, null, 2) + "\n");
  const lines = [
    "# Component value and wiring inventory", "",
    "This is static evidence, NOT confirmation of runtime connectivity. Nothing is deleted.", "",
    "Baseline: " + result.totals.baseline + "; present: " + result.totals.present,
    "; inventory drift: " + result.totals.drift,
    "; components needing caller review: " + result.totals.candidatesForWiringReview, "",
    "| Component | State | Backlog mention | Next |", "| --- | --- | --- | --- |",
    ...result.components.map(x => "| " + x.id + " | " + x.status + " | " + (x.backlogReference ? "yes" : "no") + " | " + x.next + " |"),
  ];
  writeFileSync(join(folder, "report.md"), lines.join("\n") + "\n");
  console.log(JSON.stringify(result.totals, null, 2));
  console.log("Reports: .tmp/component-value-audit/report.json and report.md");
  if (result.drift.length) {
    console.error(result.drift.join("\n"));
    process.exitCode = 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) run();
