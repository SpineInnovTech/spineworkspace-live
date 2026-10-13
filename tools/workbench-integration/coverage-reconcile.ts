/**
 * Coverage reconciliation engine (P2).
 *
 * Classifies every catalog entry (151 native L1 + 13 shared All Work + 247
 * proposed) against the ACTUAL SpineWorkspace registry — never against the
 * spreadsheet count. Implementation authority comes from the repository's
 * registered views and runtime contracts; the Excel catalog is a planning /
 * coverage checklist only.
 *
 * Classification (from the mandate):
 *   shared-capability  — the shared "All Work" entry (13, one per domain)
 *   alias              — resolves to a canonical view via VIEW_ALIASES / domain alias
 *   implemented        — a real component exists in domain-view-runtime-registry.tsx
 *   registered-only    — present in the runtime view-key index (routing known) but
 *                        no component registered
 *   planned            — proposed entry with no registry/index presence
 *   blocked            — known product exception (e.g. product/engineering fallback)
 *
 * "verified" is deliberately NOT claimed: the catalog's own provenance says no
 * runtime was verified. Runtime proof requires the live acceptance gate, which
 * is reported separately. So "implemented" here means "component exists", i.e.
 * implemented-but-unverified.
 */

import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Import the REAL classification logic so we do not reimplement it.
import { hasRuntimeDomainView } from "../../apps/web/components/l1/domain-view-runtime-index";

const here = dirname(fileURLToPath(import.meta.url));
const load = <T>(name: string): T =>
  JSON.parse(readFileSync(join(here, name), "utf8")) as T;

// Runtime registry truth (component existence).
const registryKeys = load<Record<string, string[]>>("registry_keys.json");
// Runtime index maps (projection→domain, domain aliases, view aliases).
const runtimeMaps = load<{
  proj2dom: Record<string, string>;
  dom_alias: Record<string, string>;
  view_aliases: Record<string, Record<string, string>>;
}>("runtime_maps.json");
// Catalog rows.
const catalog = load<{ l1: Row[]; proposed: Row[] }>("catalog.json");

type Row = Record<string, string>;

const registry = registryKeys;
const { proj2dom, dom_alias, view_aliases } = runtimeMaps;
const { l1, proposed } = catalog;

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function componentKeysFor(domainId: string): Set<string> {
  const internal =
    dom_alias[domainId] ?? proj2dom[domainId] ?? domainId;
  return new Set(registry[internal] ?? registry[domainId] ?? []);
}

function aliasResolvedView(domainId: string, slug: string): string | null {
  const internal = dom_alias[domainId] ?? proj2dom[domainId] ?? domainId;
  return view_aliases[internal]?.[slug] ?? view_aliases[domainId]?.[slug] ?? null;
}

type Classification = {
  entryId: string;
  domainId: string;
  canonicalDomain: string;
  name: string;
  slug: string;
  kind: string; // native-l1 | shared-all-work | proposed
  status: string; // catalog status
  classification: string;
  componentPresent: boolean;
  runtimeIndexPresent: boolean;
  aliasOf: string | null;
};

function classify(row: Row, kind: "native-l1" | "shared-all-work" | "proposed"): Classification {
  const domainId = row["Domain ID"] ?? row["Domain ID"] ?? "";
  const canonicalDomain = row["Canonical Domain"] ?? "";
  const name =
    kind === "proposed" ? row["Proposed View"] ?? "" : row["Exact L1 View"] ?? "";
  const entryId =
    kind === "proposed" ? row["Proposal ID"] ?? "" : row["Entry ID"] ?? "";
  const status = row["Status"] ?? "";
  const slug = slugify(name);

  const comps = componentKeysFor(domainId);
  const componentPresent = comps.has(slug);

  // Use the real runtime-index classifier (handles domain + view aliases).
  const runtimeIndexPresent = hasRuntimeDomainView(domainId, slug);

  const aliasOf = aliasResolvedView(domainId, slug);

  let classification: string;
  if (kind === "shared-all-work") {
    classification = "shared-capability";
  } else if (aliasOf) {
    classification = "alias";
  } else if (componentPresent) {
    classification = "implemented-unverified";
  } else if (runtimeIndexPresent) {
    classification = "registered-only";
  } else if (slug === "all-work") {
    classification = "shared-capability";
  } else {
    classification = kind === "proposed" ? "planned" : "registered-only";
  }

  return {
    entryId,
    domainId,
    canonicalDomain,
    name,
    slug,
    kind,
    status,
    classification,
    componentPresent,
    runtimeIndexPresent,
    aliasOf,
  };
}

const results: Classification[] = [];
for (const row of l1) {
  const isShared = (row["Status"] ?? "") === "Shared Entry";
  results.push(classify(row, isShared ? "shared-all-work" : "native-l1"));
}
for (const row of proposed) {
  results.push(classify(row, "proposed"));
}

// Summary
const summary: Record<string, number> = {};
for (const r of results) summary[r.classification] = (summary[r.classification] ?? 0) + 1;

const byKind: Record<string, number> = {};
for (const r of results) byKind[r.kind] = (byKind[r.kind] ?? 0) + 1;

const report = {
  generatedAt: new Date().toISOString(),
  doctrine:
    "Implementation authority = repository registry + runtime contracts. Excel catalog is a planning checklist, not a build spec. No view is generated to satisfy a count.",
  totals: {
    catalogEntries: results.length,
    byKind,
    byClassification: summary,
  },
  registryTruth: {
    domainKeys: Object.keys(registry).length,
    registeredComponents: Object.values(registry).reduce((a, b) => a + b.length, 0),
  },
  entries: results,
};

writeFileSync(
  new URL("./coverage-report.json", import.meta.url),
  JSON.stringify(report, null, 2)
);

// Markdown summary
const md: string[] = [];
md.push(`# Workbench Coverage Reconciliation\n`);
md.push(`Generated: ${report.generatedAt}\n`);
md.push(`> ${report.doctrine}\n`);
md.push(`## Totals\n`);
md.push(`- Catalog entries classified: **${results.length}**`);
md.push(`- Registry truth: **${report.registryTruth.registeredComponents}** components across **${report.registryTruth.domainKeys}** domain keys\n`);
md.push(`### By kind\n`);
for (const [k, v] of Object.entries(byKind)) md.push(`- ${k}: ${v}`);
md.push(`\n### By classification\n`);
for (const [k, v] of Object.entries(summary)) md.push(`- ${k}: ${v}`);
md.push(`\n## Classification key\n`);
md.push(`- **implemented-unverified** — a real component exists in the runtime registry; not runtime-proven (catalog itself claims no runtime verification).`);
md.push(`- **registered-only** — routing key known to the runtime index but no registered component.`);
md.push(`- **alias** — resolves to a canonical view via VIEW_ALIASES / domain alias (not a distinct page).`);
md.push(`- **shared-capability** — the shared "All Work" entry (13, one per domain; not part of the 151).`);
md.push(`- **planned** — proposed candidate with no registry/index presence (not generated).\n`);
writeFileSync(new URL("./coverage-report.md", import.meta.url), md.join("\n"));

console.log("Catalog entries classified:", results.length);
console.log("By kind:", byKind);
console.log("By classification:", summary);
console.log("Registry truth:", report.registryTruth);
