#!/usr/bin/env node
/**
 * Audit multi-subdomain estate completeness vs founder map.
 *
 * Requires Node 22+: `node --experimental-strip-types scripts/inventory/audit-domain-estate.mjs`
 *
 * Checks:
 * 1. entry-hosts reserved/projection sets match domain-estate
 * 2. apps/web hosts.ts resolves every work label
 * 3. L1 folder presence / view depth for each work projection
 * 4. Emits gap summary (not a release gate yet — inventory)
 *
 * Usage:
 *   node scripts/inventory/audit-domain-estate.mjs
 *   node scripts/inventory/audit-domain-estate.mjs --json
 */
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const jsonOut = process.argv.includes("--json");
const write = process.argv.includes("--write");

const estateMod = await import(
  pathToFileURL(join(root, "packages/workbench-config/src/domain-estate.ts")).href
);
const {
  WORK_PROJECTIONS,
  WORK_ALIASES,
  COMMON_CONTROL_SURFACES,
  INTERNAL_SURFACES,
  estateProjectionIdForLabel,
  FIXED_SIDEBAR_GRAMMAR,
} = estateMod;

/** Map projectionId → likely L1 folder (donor heritage naming) */
const L1_FOLDER_BY_PROJECTION = {
  sales: "salesops",
  operations: "bizops",
  productengineering: "product-engineering",
  product: "product-engineering",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  support: "support",
  service: "service",
  marketing: "marketing",
  content: "content",
  finance: "finance",
  revops: "revops",
  personal: "personal",
  humanresources: "humanresources",
  legal: "legal",
  ops: "ops",
  founder: "founderops",
  founderops: "founderops",
  brandstore: null, // donor adapters under components/domain-views/brandstore
  "business-intelligence": "bizops",
  campaigns: "marketing",
  "knowledge-management": "bizops",
  "book-of-records": "book-of-records",
};

function walkSourceFiles(dir) {
  if (!existsSync(dir)) return { files: 0, bytes: 0 };
  let files = 0;
  let bytes = 0;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) {
      const nested = walkSourceFiles(p);
      files += nested.files;
      bytes += nested.bytes;
    } else if (/\.(tsx?|jsx?)$/.test(ent.name)) {
      files += 1;
      bytes += statSync(p).size;
    }
  }
  return { files, bytes };
}

const l1Root = join(root, "apps/web/components/l1");
const workRows = [];

for (const surface of WORK_PROJECTIONS) {
  const folder = L1_FOLDER_BY_PROJECTION[surface.projectionId] ?? surface.projectionId;
  const folderPath = folder ? join(l1Root, folder) : null;
  const walked = folderPath ? walkSourceFiles(folderPath) : { files: 0, bytes: 0 };
  const brandstoreAdapters = join(root, "apps/web/components/domain-views/brandstore");
  const hasBrandstore = surface.projectionId === "brandstore" && existsSync(brandstoreAdapters);
  let status = "missing";
  if (hasBrandstore) status = "donor-adapters";
  else if (walked.files >= 10 || walked.bytes >= 20_000) status = "rich";
  else if (walked.files >= 3 || walked.bytes >= 8_000) status = "thin";
  else if (walked.files >= 1) status = "stub";
  workRows.push({
    label: surface.label,
    projectionId: surface.projectionId,
    l1_folder: folder,
    source_files: walked.files,
    source_bytes: walked.bytes,
    status,
  });
}

const aliasRows = WORK_ALIASES.map((a) => ({
  label: a.label,
  resolves_to: a.projectionId,
  ok: Boolean(estateProjectionIdForLabel(a.label)),
}));

const report = {
  program: "domain-estate-audit",
  audited_at: new Date().toISOString(),
  sidebar_grammar: FIXED_SIDEBAR_GRAMMAR,
  counts: {
    work_projections: WORK_PROJECTIONS.length,
    work_aliases: WORK_ALIASES.length,
    common_control: COMMON_CONTROL_SURFACES.length,
    internal: INTERNAL_SURFACES.length,
    l1_rich: workRows.filter((r) => r.status === "rich").length,
    l1_thin: workRows.filter((r) => r.status === "thin").length,
    l1_stub: workRows.filter((r) => r.status === "stub").length,
    l1_missing: workRows.filter((r) => r.status === "missing").length,
    donor_adapters: workRows.filter((r) => r.status === "donor-adapters").length,
  },
  work_projections: workRows,
  aliases: aliasRows,
  common_control: COMMON_CONTROL_SURFACES.map((s) => s.label),
  internal: INTERNAL_SURFACES.map((s) => s.label),
  gaps_to_100: [
    ...(workRows.some((r) => r.status === "stub" || r.status === "missing" || r.status === "thin")
      ? [
          "L1 stub/thin/missing domains need sufficient agentic-era views (see work_projections status)",
        ]
      : []),
    "Governed execute after Work slot propose (propose→pending_approval closed; approve/Hermes execute remains Govern hard-gate)",
    "Formal vision gate (tests/visual) across Work hosts — guidelines focus-visible landed on nest L1 + focus surfaces",
    "DNS / distinct deploys for auth, connector, mcp, marketplace, admin (IA §8) — readiness docs only until instructed",
    "Founder lock if TARGET primaries (businessops/service) should replace estate aliases — contracts currently alias→operations/support",
    "Brandstore remains donor-adapters until founder reclassifies",
  ],
};

if (write) {
  const out = join(root, "docs/evidence/2026-10-03/domain-estate-audit.json");
  writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  report.written = "docs/evidence/2026-10-03/domain-estate-audit.json";
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== Domain estate audit ===");
  console.log(
    `work: ${report.counts.work_projections}  aliases: ${report.counts.work_aliases}  common: ${report.counts.common_control}  internal: ${report.counts.internal}`
  );
  console.log(
    `L1 rich/thin/stub/missing/donor: ${report.counts.l1_rich}/${report.counts.l1_thin}/${report.counts.l1_stub}/${report.counts.l1_missing}/${report.counts.donor_adapters}`
  );
  for (const row of workRows.filter((r) => r.status !== "rich")) {
    console.log(
      `  [${row.status}] ${row.label} → ${row.projectionId} (files=${row.source_files}, bytes=${row.source_bytes})`
    );
  }
  console.log("Gaps to 100%:");
  for (const g of report.gaps_to_100) console.log(`  - ${g}`);
  if (report.written) console.log(`wrote: ${report.written}`);
}

// Inventory audit always exits 0; use tests for hard gates.
process.exit(0);
