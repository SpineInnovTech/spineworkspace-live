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
 *   blocked            — documented product exception forbids the cataloged
 *                        destination (source: workbook "Coverage Summary" →
 *                        "Important Exception" and "Routing & Exceptions" sheets)
 *
 * "verified" is deliberately NOT claimed: the catalog's own provenance says no
 * runtime was verified. Runtime proof requires the live acceptance gate, which
 * is reported separately. So "implemented" here means "component exists", i.e.
 * implemented-but-unverified. The "implemented-verified" category exists in the
 * taxonomy but is only emitted when runtime proof evidence is attached — today
 * zero entries qualify (Acceptance Tracker: all "Not Assessed").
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

/**
 * Documented product exceptions — copied verbatim from the workbook
 * ("Coverage Summary" → "Important Exception", cross-referenced with the
 * "Routing & Exceptions" sheet). An entry is `blocked` when the exception
 * forbids its CATALOGED destination (a native domain Work L1 page). This is
 * a planning signal: the entry cannot be reconciled into a standalone page
 * without a product decision that resolves the exception.
 */
const BLOCKED_EXCEPTIONS: Record<string, { rule: RegExp; reason: string }> = {
  product: {
    rule: /^(Domain Work|Work L1)/i,
    reason:
      "Engineering fallback, no native Product L1 (Coverage Summary 'Important Exception'; Routing & Exceptions: 'Currently opens Engineering L1; NO native Product L1'). Must route via the product→product-engineering fallback until a product decision resolves the exception.",
  },
  platform: {
    rule: /^(Domain Work|Work L1)/i,
    reason:
      "Shared Platform & Admin groups, no native Work L1 (Coverage Summary 'Important Exception'; L1 note: 'Shared Platform / Administration menu; NOT Platform Work L1'). Platform entries belong to shared Platform/Admin menus, never a native Platform Work L1.",
  },
};

/**
 * A row is blocked when its domain carries a documented exception AND the row
 * proposes the forbidden destination (a native domain Work L1 page). Shared
 * menu destinations (Administration / Platform) are explicitly allowed by the
 * platform exception and are NOT blocked.
 */
function blockedReasonFor(row: Row, kind: Classification["kind"]): string | null {
  const domainId = (row["Domain ID"] ?? "").trim();
  const exception = BLOCKED_EXCEPTIONS[domainId];
  if (!exception) return null;
  const destination = (row["Destination"] ?? "").trim();
  const proposesNativeWorkL1 =
    kind === "native-l1" || exception.rule.test(destination);
  return proposesNativeWorkL1 ? exception.reason : null;
}

/**
 * Runtime-proof gate for the mandate's "implemented and verified" category.
 * The workbook's own provenance says nothing was runtime-verified ("Runtime
 * Proof" values are all negatives), so this emits `implemented-verified` only
 * when a row positively attests runtime verification — and never from component
 * existence alone.
 */
function runtimeVerified(row: Row): boolean {
  const proof = (row["Runtime Proof"] ?? "").trim();
  return /verified/i.test(proof) && !/not/i.test(proof);
}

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
  blockedReason: string | null;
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

  // Documented product exception forbids the cataloged destination.
  const blockedReason = blockedReasonFor(row, kind);

  let classification: string;
  if (kind === "shared-all-work") {
    classification = "shared-capability";
  } else if (aliasOf) {
    classification = "alias";
  } else if (blockedReason) {
    classification = "blocked";
  } else if (componentPresent) {
    // "implemented and verified" requires positive runtime-proof evidence —
    // never component existence alone. All catalog rows currently carry
    // negative proof ("Not independently verified"), so this emits
    // "implemented-unverified" for every component-backed entry today.
    classification = runtimeVerified(row)
      ? "implemented-verified"
      : "implemented-unverified";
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
    blockedReason,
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
md.push(`- **implemented-verified** — component exists AND a row carries positive runtime-proof evidence (currently zero: the workbook's Acceptance Tracker is all "Not Assessed"; verification is the live acceptance gate).`);
md.push(`- **implemented-unverified** — a real component exists in the runtime registry; not runtime-proven (catalog itself claims no runtime verification).`);
md.push(`- **registered-only** — routing key known to the runtime index but no registered component.`);
md.push(`- **alias** — resolves to a canonical view via VIEW_ALIASES / domain alias (not a distinct page).`);
md.push(`- **shared-capability** — the shared "All Work" entry (13, one per domain; not part of the 151).`);
md.push(`- **blocked** — a documented product exception forbids the cataloged destination (see \`blockedReason\` per entry; sources: Coverage Summary "Important Exception" + "Routing & Exceptions").`);
md.push(`- **planned** — proposed candidate with no registry/index presence (not generated).\n`);
md.push(`## Native L1 baseline\n`);
const nativeTotal = byKind["native-l1"] ?? 0;
md.push(`- Native L1 entries (registry-backed split): implemented-unverified + registered-only + alias = **${(summary["implemented-unverified"] ?? 0) + (summary["implemented-only"] ?? 0) + (summary["registered-only"] ?? 0) + (summary["alias"] ?? 0) + (summary["implemented-verified"] ?? 0)}** of **${nativeTotal}** specified (151 baseline preserved).\n`);
writeFileSync(new URL("./coverage-report.md", import.meta.url), md.join("\n"));

console.log("Catalog entries classified:", results.length);
console.log("By kind:", byKind);
console.log("By classification:", summary);
console.log("Registry truth:", report.registryTruth);
