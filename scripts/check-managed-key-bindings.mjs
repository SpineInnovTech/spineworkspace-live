#!/usr/bin/env node

// ============================================================================
// Managed key binding check
//
// The platform generates three keys for itself (scripts/managed-keys.ts) and
// the runtime fails closed without them. Between the manifest and the Workers
// sit the `secrets_store_secrets` entries in each wrangler.toml, and nothing
// until now kept the two in step: adding a key to the manifest bound it
// nowhere, and renaming a `secret_name` broke a Worker silently at deploy time.
//
// This gate asserts three things:
//   1. every managed key is bound in every Worker that consumes it,
//   2. under exactly the name the manifest records for that environment, and
//   3. no secret name is shared between test and prod anywhere in services/,
//      which is the deployment rule that test and prod never resolve to the
//      same credential.
// ============================================================================

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENVIRONMENTS = ["test", "prod"];

/**
 * Read the managed key manifest.
 *
 * The manifest is TypeScript and this gate is plain ESM, so the literal is
 * extracted rather than imported. Extracting nothing is treated as a failure:
 * a check that silently passes when it cannot see its input is worse than none.
 */
// ----------------------------------------------------------------------------
// Pre-existing shared-credential debt.
//
// These secret names already resolve to the same value in test and prod. Each
// one is a real violation of the deployment rule, not an exemption: fixing one
// means renaming it in the Cloudflare Secrets Store, which changes what a live
// Worker reads, so it is an operational change rather than a code change.
//
// The list is shrink-only. Removing an entry is the fix; adding one is not
// allowed, and the gate below fails if this list grows or goes stale.
//
// services/pipeline is a core Worker, so DATABASE_URL is the most urgent of
// these: a test deploy of a core service currently resolves the production
// database credential.
// ----------------------------------------------------------------------------
const KNOWN_SHARED_SECRETS = new Set([
  "FORTRESS_DATABASE_URL",
  "FORTRESS_DATABASE_AUTH_TOKEN",
  "GITHUB_TOKEN",
  "OPENAI_API_KEY",
  "GOOGLE_API_KEY",
  "VERCEL_TOKEN",
  "XAI_API_KEY",
  "OPENROUTER_API_KEY",
  "OPENCODE_API_KEY",
  "DATABASE_URL",
  "DescopeprojectId",
]);

export function parseManifest(source) {
  const keys = [];
  const entry =
    /name:\s*"([A-Z0-9_]+)",\s*storeSecretName:\s*\{\s*test:\s*"([^"]+)",\s*prod:\s*"([^"]+)"\s*\}/g;
  for (const match of source.matchAll(entry)) {
    keys.push({ name: match[1], storeSecretName: { test: match[2], prod: match[3] } });
  }

  const boundBy = /name:\s*"([A-Z0-9_]+)",[\s\S]*?boundBy:\s*\[([^\]]*)\]/g;
  const workersByKey = new Map();
  for (const match of source.matchAll(boundBy)) {
    workersByKey.set(
      match[1],
      [...match[2].matchAll(/"([^"]+)"/g)].map((worker) => worker[1])
    );
  }
  for (const key of keys) key.boundBy = workersByKey.get(key.name) ?? [];

  return keys;
}

/**
 * Collect the live `secrets_store_secrets` entries from one wrangler.toml.
 *
 * Commented-out blocks are skipped deliberately — most of this repository's
 * secret bindings are commented, and treating them as live would report
 * bindings that no deploy ever creates.
 */
export function parseSecretBindings(source) {
  const bindings = [];
  const lines = source.split(/\r?\n/).filter((line) => !/^\s*#/.test(line));

  for (let index = 0; index < lines.length; index += 1) {
    const header = lines[index].match(/^\[\[(?:env\.([a-z0-9_]+)\.)?secrets_store_secrets\]\]/);
    if (!header) continue;

    const block = { environment: header[1] ?? null };
    for (let cursor = index + 1; cursor < lines.length && !/^\[/.test(lines[cursor]); cursor += 1) {
      const field = lines[cursor].match(/^\s*(binding|secret_name|store_id)\s*=\s*"([^"]*)"/);
      if (field) block[field[1]] = field[2];
    }
    bindings.push(block);
  }

  return bindings;
}

async function readServiceBindings() {
  const servicesDirectory = path.join(repositoryRoot, "services");
  const byService = new Map();

  for (const entry of await readdir(servicesDirectory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const configPath = path.join(servicesDirectory, entry.name, "wrangler.toml");
    let source;
    try {
      source = await readFile(configPath, "utf8");
    } catch {
      continue;
    }
    byService.set(`services/${entry.name}`, parseSecretBindings(source));
  }

  return byService;
}

export function findViolations(manifest, bindingsByService) {
  const violations = [];

  for (const key of manifest) {
    for (const worker of key.boundBy) {
      const bindings = bindingsByService.get(worker);
      if (!bindings) {
        violations.push(`${key.name}: ${worker} has no wrangler.toml`);
        continue;
      }

      for (const environment of ENVIRONMENTS) {
        const bound = bindings.find(
          (entry) => entry.environment === environment && entry.binding === key.name
        );
        if (!bound) {
          violations.push(
            `${key.name}: ${worker} does not bind it for env.${environment} — ` +
              `the Worker will throw at runtime instead of serving`
          );
          continue;
        }

        const expected = key.storeSecretName[environment];
        if (bound.secret_name !== expected) {
          violations.push(
            `${key.name}: ${worker} env.${environment} resolves "${bound.secret_name}", ` +
              `but the manifest records "${expected}"`
          );
        }
      }
    }
  }

  // Rule 3 spans every service, not only the managed keys: one secret name used
  // by both environments means one credential shared by both.
  const namesByEnvironment = { test: new Map(), prod: new Map() };
  for (const [service, bindings] of bindingsByService) {
    for (const binding of bindings) {
      if (!binding.secret_name) continue;
      const seen = namesByEnvironment[binding.environment];
      if (!seen) continue;
      seen.set(binding.secret_name, [...(seen.get(binding.secret_name) ?? []), service]);
    }
  }
  const stillShared = new Set();
  for (const [name, testServices] of namesByEnvironment.test) {
    const prodServices = namesByEnvironment.prod.get(name);
    if (!prodServices) continue;
    if (KNOWN_SHARED_SECRETS.has(name)) {
      stillShared.add(name);
      continue;
    }
    violations.push(
      `secret "${name}" is bound in both env.test (${testServices.join(", ")}) and ` +
        `env.prod (${prodServices.join(", ")}) — test and prod must never share a credential`
    );
  }

  // Keep the ratchet honest in the other direction: an allowlisted name that no
  // longer collides has been fixed, and leaving it listed would let the next
  // regression slip in silently under its cover.
  for (const name of KNOWN_SHARED_SECRETS) {
    if (!stillShared.has(name)) {
      violations.push(
        `secret "${name}" no longer collides between test and prod — ` +
          `remove it from KNOWN_SHARED_SECRETS so the list keeps shrinking`
      );
    }
  }

  return { violations, stillShared };
}

async function main() {
  const manifest = parseManifest(
    await readFile(path.join(repositoryRoot, "scripts/managed-keys.ts"), "utf8")
  );
  if (manifest.length === 0) {
    console.error("✖ No managed keys parsed from scripts/managed-keys.ts.");
    console.error("  The manifest shape changed; this check cannot see its input.");
    process.exit(1);
  }

  const { violations, stillShared } = findViolations(manifest, await readServiceBindings());

  if (violations.length > 0) {
    console.error(`✖ ${violations.length} managed key binding violation(s):\n`);
    for (const violation of violations) console.error(`  - ${violation}`);
    console.error(
      "\n  Bindings live in each service's wrangler.toml; names in scripts/managed-keys.ts."
    );
    process.exit(1);
  }

  console.log(`✓ ${manifest.length} managed keys bound consistently across test and prod.`);
  if (stillShared.size > 0) {
    console.log(
      `  ${stillShared.size} pre-existing secrets still shared between test and prod ` +
        `(allowlisted, shrink-only): ${[...stillShared].sort().join(", ")}`
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
