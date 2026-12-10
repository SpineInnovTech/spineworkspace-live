#!/usr/bin/env node
/**
 * Deployable Catalog Validator
 *
 * Enforces strict classification of all SpineWorkspace applications,
 * domain compositions, platform services, operator surfaces, sites,
 * and tooling in config/deployments/deployable-catalog.json.
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MANIFEST = "config/deployments/deployable-catalog.json";
export const SCHEMA = "spineworkspace/deployable-catalog/v1";

export const CLASSES = new Set([
  "product-runtime",
  "domain-app",
  "platform-service",
  "operator-app",
  "public-site",
  "paired-frontend",
  "client-app",
  "tooling",
]);

export const LIFECYCLE_STATES = new Set([
  "active",
  "gap",
  "decision-pending",
  "retire-candidate",
  "live-unmanaged",
]);

export const RELEASE_STATUSES = new Set([
  "registered",
  "not-registered",
  "external",
]);

const nonEmpty = (val) => typeof val === "string" && val.trim().length > 0;

export function validateCatalog(catalog, { apps = [], services = [], registeredTargets = [], ownershipUnits = [], surfaceIds = [] } = {}) {
  const errors = [];
  const warnings = [];

  if (!catalog || typeof catalog !== "object") {
    return { valid: false, errors: ["Catalog must be a valid JSON object"], warnings: [] };
  }

  if (catalog.$schema !== SCHEMA) {
    errors.push(`$schema must be ${SCHEMA}, got ${catalog.$schema}`);
  }

  if (!Array.isArray(catalog.entries)) {
    return { valid: false, errors: ["catalog.entries must be an array"], warnings: [] };
  }

  const seenIds = new Set();
  const classifiedAppDirs = new Set();
  const classifiedServiceDirs = new Set();
  const registeredInCatalog = new Set();
  const liveUnmanaged = [];

  for (const entry of catalog.entries) {
    if (!entry || typeof entry !== "object") {
      errors.push("Each entry must be an object");
      continue;
    }

    // Required fields
    if (!nonEmpty(entry.id)) errors.push(`Entry missing valid 'id': ${JSON.stringify(entry)}`);
    else if (seenIds.has(entry.id)) errors.push(`Duplicate entry id '${entry.id}'`);
    else seenIds.add(entry.id);

    if (!nonEmpty(entry.source)) errors.push(`Entry '${entry.id}' missing valid 'source'`);
    if (!CLASSES.has(entry.class)) errors.push(`Entry '${entry.id}' invalid class '${entry.class}'`);
    if (!nonEmpty(entry.group)) errors.push(`Entry '${entry.id}' missing valid 'group'`);
    if (!nonEmpty(entry.runtime)) errors.push(`Entry '${entry.id}' missing valid 'runtime'`);
    if (!RELEASE_STATUSES.has(entry.release)) errors.push(`Entry '${entry.id}' invalid release status '${entry.release}'`);
    if (!Array.isArray(entry.hosts)) errors.push(`Entry '${entry.id}' 'hosts' must be an array`);
    if (!LIFECYCLE_STATES.has(entry.lifecycle)) errors.push(`Entry '${entry.id}' invalid lifecycle '${entry.lifecycle}'`);

    if (entry.release === "registered") {
      registeredInCatalog.add(entry.runtime);
      registeredInCatalog.add(entry.id);
      if (entry.source?.startsWith("services/")) {
        registeredInCatalog.add(entry.source.replace("services/", ""));
      }
      if (entry.source?.startsWith("apps/")) {
        registeredInCatalog.add(entry.source.replace("apps/", ""));
      }
    }

    if (entry.lifecycle === "live-unmanaged") {
      liveUnmanaged.push(entry.id);
    }

    // Track classified directories
    if (typeof entry.source === "string") {
      if (entry.source.startsWith("apps/")) {
        const dir = entry.source.split("/")[1];
        if (dir) classifiedAppDirs.add(dir);
      } else if (entry.source.startsWith("services/")) {
        const dir = entry.source.split("/")[1];
        if (dir) classifiedServiceDirs.add(dir);
      }
    }
  }

  // Detect unclassified apps/ directories
  for (const app of apps) {
    if (!classifiedAppDirs.has(app)) {
      errors.push(`Unclassified repository application under apps/${app}`);
    }
  }

  // Detect unclassified services/ directories
  for (const service of services) {
    if (!classifiedServiceDirs.has(service)) {
      errors.push(`Unclassified repository service under services/${service}`);
    }
  }

  // Verify registered production release targets
  for (const target of registeredTargets) {
    if (!registeredInCatalog.has(target)) {
      errors.push(`Registered release target '${target}' is not registered in the deployable catalog`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalEntries: catalog.entries.length,
      classes: [...new Set(catalog.entries.map((e) => e.class))],
      liveUnmanaged,
      registeredCount: catalog.entries.filter((e) => e.release === "registered").length,
    },
  };
}

const isDirectExecution = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectExecution) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
  const manifestPath = path.join(rootDir, MANIFEST);

  if (!existsSync(manifestPath)) {
    console.error(`Missing catalog manifest at ${manifestPath}`);
    process.exit(1);
  }

  const catalog = JSON.parse(readFileSync(manifestPath, "utf-8"));
  const appsDir = path.join(rootDir, "apps");
  const servicesDir = path.join(rootDir, "services");

  /**
   * Enumerate what the *repository* contains, not what this working copy happens to hold.
   *
   * `readdirSync` used to decide the truth. A gitignored leftover directory — the residue of checking out a branch that
   * still carried `apps/one-auth`, which `git status` does not even list — then demanded a catalogue entry, so the gate
   * failed on local debris that CI could never see. Tracked paths are the only honest input.
   */
  const trackedDirs = (prefix) => {
    try {
      const out = execFileSync("git", ["ls-files", prefix], { cwd: rootDir, encoding: "utf-8" });
      const dirs = new Set();
      for (const line of out.split("\n")) {
        const [first, second] = line.split("/");
        if (first === prefix.replace("/", "") && second) dirs.add(second);
      }
      return [...dirs];
    } catch {
      return null;
    }
  };

  const apps = trackedDirs("apps/") ?? (existsSync(appsDir) ? readdirSync(appsDir) : []);
  const services =
    trackedDirs("services/") ?? (existsSync(servicesDir) ? readdirSync(servicesDir) : []);

  let registeredTargets = [];
  const topoPath = path.join(rootDir, "config/deployments/product-release-topology.json");
  if (existsSync(topoPath)) {
    const topo = JSON.parse(readFileSync(topoPath, "utf-8"));
    registeredTargets = (topo.surfaces || []).flatMap((s) => s.artifactTargets || []);
  }

  const result = validateCatalog(catalog, { apps, services, registeredTargets });

  if (!result.valid) {
    console.error("❌ Catalog validation failed:");
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`✅ Deployable Catalog is valid. Total entries: ${result.stats.totalEntries}`);
  console.log(`   Classes represented: ${result.stats.classes.join(", ")}`);
  console.log(`   Registered units: ${result.stats.registeredCount}`);
  if (result.stats.liveUnmanaged.length > 0) {
    console.log(`   ⚠️ Entries marked live-unmanaged (catalog claim, not a live probe): ${result.stats.liveUnmanaged.join(", ")}`);
  }
}
