#!/usr/bin/env node
/**
 * Code-based fabric + storage alignment audit.
 * Scans the repo for anchor packages, wiring signals, tests, and storage bindings.
 *
 * Usage:
 *   node scripts/fabric-storage-alignment-audit.mjs
 *   node scripts/fabric-storage-alignment-audit.mjs --write
 *   node scripts/fabric-storage-alignment-audit.mjs --verify
 *
 * Output: JSON to stdout; --write updates the pinned evidence file.
 * --verify regenerates and exits 1 if committed evidence drifted.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
/** Pinned baseline snapshot (regenerate with --write after intentional scanner changes). */
const EVIDENCE_REL = "docs/evidence/2026-10-06/fabric-storage-code-alignment.json";

/** Doctrine: services that should own blob/object plane when R2 is available. */
const R2_EXPECTED_OWNERS = new Set(["knowledge", "store"]);

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === "dist" || ent.name === ".git") continue;
    const p = join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

function countTsAndTests(dir) {
  const files = walk(join(ROOT, dir)).filter((f) => f.endsWith(".ts"));
  const tests = files.filter((f) => f.includes(".test.") || f.includes(".spec."));
  return { ts: files.length - tests.length, tests: tests.length };
}

function rgCount(pattern, glob) {
  try {
    const out = execSync(`rg -l ${JSON.stringify(pattern)} --glob ${JSON.stringify(glob)}`, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return out.trim() ? out.trim().split("\n").filter(Boolean).length : 0;
  } catch {
    return 0;
  }
}

function rgFiles(pattern, glob) {
  try {
    const out = execSync(`rg -l ${JSON.stringify(pattern)} --glob ${JSON.stringify(glob)}`, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const files = out.trim()
      ? out.trim().split("\n").filter(Boolean).map((f) => relative(ROOT, f))
      : [];
    return files.sort();
  } catch {
    return [];
  }
}

function serviceNameFromWrangler(path) {
  const m = path.match(/services\/([^/]+)\/wrangler\.toml$/);
  return m ? m[1] : "unknown";
}

function srcReferencesR2(service) {
  const srcDir = join(ROOT, "services", service, "src");
  if (!existsSync(srcDir)) return false;
  const files = walk(srcDir).filter((f) => f.endsWith(".ts"));
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    if (/\b(env\.)?(FILES|R2_BUCKET)\b/.test(text)) return true;
  }
  return false;
}

function wranglerStats() {
  const configs = walk(join(ROOT, "services")).filter((f) => f.endsWith("wrangler.toml"));
  let vectorizeBound = 0;
  let d1Bound = 0;
  const r2Notes = [];
  for (const f of configs) {
    const text = readFileSync(f, "utf8");
    const rel = relative(ROOT, f);
    const service = serviceNameFromWrangler(rel);
    if (/\[\[vectorize\]\]|\[\[env\.\w+\.vectorize\]\]/m.test(text)) vectorizeBound++;
    if (/\[\[d1_databases\]\]|\[\[env\.\w+\.d1_databases\]\]/m.test(text)) d1Bound++;
    if (!/R2 not enabled|FILES removed|FILES unbound|R2 for file|DISABLED: R2/i.test(text)) continue;
    const codeExpectsR2 = srcReferencesR2(service);
    const doctrineOwner = R2_EXPECTED_OWNERS.has(service) || codeExpectsR2;
    let classification = "INTENTIONALLY_NOT_OWNER";
    if (doctrineOwner) classification = "EXPECTED_OWNER_BUT_DISABLED";
    else if (codeExpectsR2) classification = "EXPECTED_OWNER_BUT_DISABLED";
    r2Notes.push({ service, wrangler: rel, classification, codeReferencesR2Binding: codeExpectsR2 });
  }
  r2Notes.sort((a, b) => a.service.localeCompare(b.service) || a.wrangler.localeCompare(b.wrangler));
  return {
    wranglerConfigs: configs.length,
    configsWithVectorize: vectorizeBound,
    configsWithD1: d1Bound,
    r2BindingNotes: r2Notes,
    r2ExpectedOwnerButDisabled: r2Notes.filter((n) => n.classification === "EXPECTED_OWNER_BUT_DISABLED"),
    r2IntentionallyNotOwner: r2Notes.filter((n) => n.classification === "INTENTIONALLY_NOT_OWNER"),
  };
}

function scoreFromSignals(signals) {
  const { defined, implemented, wired, tests, runtimeConsumer, storageBound, tenantInMigrations } =
    signals;
  return {
    DEFINED: defined ? "Y" : "N",
    IMPLEMENTED: implemented ? (tests > 0 ? "Y" : "P") : "N",
    WIRED: wired ? (runtimeConsumer > 0 ? "Y" : "P") : "N",
    PERSISTED: storageBound ? "P" : "N",
    TENANT: tenantInMigrations ? "P" : "N",
    signals,
  };
}

const wrangler = wranglerStats();

function codeConsumers(pattern) {
  const globs = [
    "services/**/*.ts",
    "apps/**/*.ts",
    "packages/**/*.ts",
    "scripts/**/*.{ts,mjs}",
  ];
  const seen = new Set();
  for (const g of globs) {
    for (const f of rgFiles(pattern, g)) {
      if (f.includes("packages/discovery-fabric/")) continue;
      if (f.includes("fabric-storage-alignment-audit.mjs")) continue;
      seen.add(f);
    }
  }
  return [...seen];
}

const discoveryConsumers = codeConsumers("@spineworkspace/discovery-fabric|runDiscoveryAgent");

const effectiveConfigRuntime = rgFiles(
  "effective-config\\.json|compileEffectiveConfig|@spineworkspace/config-fabric",
  "services/**"
);

const capabilityGateway = rgFiles("resolveCapability", "services/gateway/**");
const capabilityConnector = rgFiles("resolveCapability", "services/connector/**");

const spineSchemaImports = rgFiles("@spineworkspace/spine-schema", "**/*.{ts,tsx}").filter(
  (f) => !f.startsWith("packages/spine-schema/")
);

const report = {
  generatedAt: new Date().toISOString(),
  repoRoot: ROOT,
  wrangler,
  workstreams: {
    A_configuration_fabric: {
      anchors: [
        "packages/config-fabric/",
        "scripts/fabric-validate.ts",
        "scripts/fabric-compile.ts",
        "scripts/fabric-verify-equivalence.mjs",
        "config/fabric/manifests/",
      ],
      metrics: {
        ...countTsAndTests("packages/config-fabric"),
        fabricCheckScript: "pnpm run fabric:check",
        runtimeConsumersInServices: effectiveConfigRuntime.length,
        runtimeConsumerPaths: effectiveConfigRuntime.slice(0, 12),
      },
      gaps: [
        effectiveConfigRuntime.length === 0
          ? "EffectiveConfig not loaded by any service Worker — shadow compile only (.fabric/effective-config)"
          : null,
        "F3–F8: resolver/workbench/workflows still split across JSON registries + TS (see CONFIGURATION-FABRIC-ALIGNMENT.md)",
      ].filter(Boolean),
      ...scoreFromSignals({
        defined: true,
        implemented: existsSync(join(ROOT, "packages/config-fabric/package.json")),
        wired: effectiveConfigRuntime.length > 0,
        tests: countTsAndTests("packages/config-fabric").tests,
        runtimeConsumer: effectiveConfigRuntime.length,
        storageBound: existsSync(join(ROOT, ".fabric/effective-config/provenance.json")),
        tenantInMigrations: false,
      }),
    },
    B_discovery_fabric: {
      anchors: [
        "packages/discovery-fabric/",
        "config/fabric/discovery/host-manifests/",
        "config/fabric/discovery/semantic-maps/",
      ],
      metrics: {
        ...countTsAndTests("packages/discovery-fabric"),
        externalConsumers: discoveryConsumers.length,
        externalConsumerPaths: discoveryConsumers,
      },
      gaps: [
        discoveryConsumers.length === 0
          ? "runDiscoveryAgent not invoked from gateway/pipeline/CLI — library + vitest only"
          : null,
        "No Spine bind for PROPOSED candidates (by design through D1)",
      ].filter(Boolean),
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: discoveryConsumers.length > 0,
        tests: countTsAndTests("packages/discovery-fabric").tests,
        runtimeConsumer: discoveryConsumers.length,
        storageBound: true,
        tenantInMigrations: false,
      }),
    },
    C_capability_fabric: {
      anchors: ["packages/capability/src/resolver.ts", "config/capabilities/", "services/gateway/src/canonical-resolution.ts"],
      metrics: {
        ...countTsAndTests("packages/capability"),
        gatewayResolveCapabilityFiles: capabilityGateway.length,
        connectorResolveCapabilityFiles: capabilityConnector.length,
      },
      gaps: [
        capabilityConnector.length === 0
          ? "services/connector does not call resolveCapability — dispatch path may bypass Capability Fabric"
          : null,
      ],
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: capabilityGateway.length > 0,
        tests: countTsAndTests("packages/capability").tests,
        runtimeConsumer: capabilityGateway.length,
        storageBound: true,
        tenantInMigrations: false,
      }),
    },
    D_spine_canonical: {
      anchors: [
        "packages/spine-schema/",
        "sql-migrations/055_adaptive_spine_12x11_full.sql",
        "services/spine/src/neon-workbench.ts",
        "services/pipeline/src/canonical/canonical-writer.ts",
      ],
      metrics: {
        ...countTsAndTests("packages/spine-schema"),
        spineSchemaImportSites: spineSchemaImports.length,
        importSample: spineSchemaImports.slice(0, 15),
        spineService: countTsAndTests("services/spine"),
        pipelineCanonical: rgCount("canonical-writer", "services/pipeline/**"),
      },
      gaps: [
        spineSchemaImports.length < 25
          ? `Sparse @spineworkspace/spine-schema adoption (${spineSchemaImports.length} consumer files outside package) — types ahead of Neon query wiring`
          : null,
      ].filter(Boolean),
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: spineSchemaImports.length > 5,
        tests: countTsAndTests("packages/spine-schema").tests,
        runtimeConsumer: spineSchemaImports.length,
        storageBound: existsSync(join(ROOT, "sql-migrations/055_adaptive_spine_12x11_full.sql")),
        tenantInMigrations: rgCount("tenant_id", "sql-migrations/*.sql") > 50,
      }),
    },
    E_memory_fabric_L1_L4: {
      anchors: [
        "services/context-fetch/src/",
        "services/continuity/src/continuity-assembler.ts",
        "docs/canon/01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md",
      ],
      metrics: {
        contextFetch: countTsAndTests("services/context-fetch"),
        continuity: countTsAndTests("services/continuity"),
        orgMemoryReads: rgCount("org_memory", "services/context-fetch/**"),
      },
      gaps: ["Dedicated Memory Fabric provider package/adapters not isolated — reads via context-fetch + D1 org_memory copies"],
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: rgCount("memory-grounding|assembleContinuity", "services/**") > 0,
        tests: countTsAndTests("services/context-fetch").tests + countTsAndTests("services/continuity").tests,
        runtimeConsumer: 2,
        storageBound: true,
        tenantInMigrations: true,
      }),
    },
    F_promotion_L5_L6: {
      anchors: ["services/pipeline/src/memory-promoter.ts", "services/intelligence/src/workflows/triage-workflow.ts"],
      metrics: {
        pipeline: countTsAndTests("services/pipeline"),
        memoryPromoterRefs: rgCount("memory-promoter|memoryPromote", "services/**"),
        orgMemoryMigrations: rgFiles("org_memory", "sql-migrations/*.sql").length,
      },
      gaps: ["End-to-end triage→govern→publish journey not live-proven (TRACEABILITY P0.6)"],
      ...scoreFromSignals({
        defined: true,
        implemented: existsSync(join(ROOT, "services/pipeline/src/memory-promoter.ts")),
        wired: true,
        tests: countTsAndTests("services/pipeline").tests,
        runtimeConsumer: 1,
        storageBound: true,
        tenantInMigrations: true,
      }),
    },
    G_knowledge_retrieval: {
      anchors: ["services/knowledge/", "services/context-fetch/wrangler.toml"],
      metrics: {
        knowledge: countTsAndTests("services/knowledge"),
        vectorizeWranglerConfigs: wrangler.configsWithVectorize,
        r2BindingNotes: wrangler.r2BindingNotes,
      },
      gaps: [
        wrangler.r2ExpectedOwnerButDisabled.length > 0
          ? `R2 EXPECTED_OWNER_BUT_DISABLED: ${wrangler.r2ExpectedOwnerButDisabled.map((n) => n.service).join(", ")}`
          : null,
        wrangler.r2IntentionallyNotOwner.length > 0
          ? `R2 INTENTIONALLY_NOT_OWNER (not counted as object-plane gap): ${wrangler.r2IntentionallyNotOwner.map((n) => n.service).join(", ")}`
          : null,
      ].filter(Boolean),
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: wrangler.configsWithVectorize > 0,
        tests: countTsAndTests("services/knowledge").tests,
        runtimeConsumer: 1,
        storageBound: wrangler.configsWithVectorize > 0,
        tenantInMigrations: false,
      }),
    },
    H_agent_home: {
      anchors: ["services/iw-agent-runtime/", "services/twin-orchestrator/"],
      metrics: {
        iwAgentRuntime: countTsAndTests("services/iw-agent-runtime"),
        twinOrchestrator: countTsAndTests("services/twin-orchestrator"),
      },
      gaps: ["twin-orchestrator has 0 package tests in src tree — runtime proof pending"],
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: true,
        tests: countTsAndTests("services/iw-agent-runtime").tests,
        runtimeConsumer: 2,
        storageBound: true,
        tenantInMigrations: false,
      }),
    },
    I_fortress_audit: {
      anchors: ["services/govern/", "services/pipeline/src/index.ts", "services/gateway/src/workbench-governed-path"],
      metrics: {
        govern: countTsAndTests("services/govern"),
        auditRefs: rgCount("audit", "services/govern/**"),
        workbenchGovernedProof: existsSync(
          join(ROOT, "services/gateway/src/workbench-governed-path.proof.integration.test.ts")
        ),
      },
      gaps: ["Append-only tamper-evident Fortress store not a single dedicated service — audit spread across govern + D1/KV"],
      ...scoreFromSignals({
        defined: true,
        implemented: existsSync(join(ROOT, "services/govern/package.json")),
        wired: true,
        tests: countTsAndTests("services/govern").tests,
        runtimeConsumer: 1,
        storageBound: true,
        tenantInMigrations: false,
      }),
    },
    J_runtime_infra: {
      anchors: ["services/*/wrangler.toml", "scripts/smoke/verify-gateway-bindings.mjs"],
      metrics: wrangler,
      gaps: [
        "Phase-1 inventory: some Workers zero-binding or stub entrypoints — run verify-gateway-bindings + release inventory",
      ],
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: wrangler.configsWithD1 > 0,
        tests: 0,
        runtimeConsumer: wrangler.wranglerConfigs,
        storageBound: true,
        tenantInMigrations: false,
      }),
    },
    K_projection_context: {
      anchors: [
        "services/context-fetch/",
        "apps/web/lib/projection-route-loader.ts",
        "packages/projection-engine/",
      ],
      metrics: {
        contextFetch: countTsAndTests("services/context-fetch"),
        projectionEngine: countTsAndTests("packages/projection-engine"),
        webLoaderTests: rgCount("loadProjectionRoute", "apps/web/**/*.test.ts"),
      },
      gaps: ["Neon-backed projection data still partial vs spine-schema catalog"],
      ...scoreFromSignals({
        defined: true,
        implemented: true,
        wired: true,
        tests: countTsAndTests("services/context-fetch").tests,
        runtimeConsumer: 2,
        storageBound: true,
        tenantInMigrations: false,
      }),
    },
  },
};

function canonicalJson(payload) {
  const { generatedAt: _generatedAt, ...stable } = payload;
  return `${JSON.stringify(stable, null, 2)}\n`;
}

const write = process.argv.includes("--write");
const verify = process.argv.includes("--verify");
const json = canonicalJson(report);
const evidencePath = join(ROOT, EVIDENCE_REL);

if (!verify) {
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

if (write) {
  mkdirSync(join(ROOT, "docs", "evidence", "2026-10-06"), { recursive: true });
  writeFileSync(evidencePath, json);
  console.error(`wrote ${EVIDENCE_REL}`);
}

if (verify) {
  if (!existsSync(evidencePath)) {
    console.error(`missing ${EVIDENCE_REL} — run pnpm run fabric:alignment-audit first`);
    process.exit(1);
  }
  const onDisk = readFileSync(evidencePath, "utf8");
  if (onDisk !== json) {
    console.error(`verify failed — ${EVIDENCE_REL} drifted from scanner (run --write and commit)`);
    process.exit(1);
  }
  console.error(`verify ok — ${EVIDENCE_REL} matches scanner`);
}
