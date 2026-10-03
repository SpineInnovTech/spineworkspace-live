#!/usr/bin/env node
/**
 * Gateway deployment guard.
 *
 * A Spine Workspace build must never rebuild or redeploy the Gateway unless
 * the Gateway itself, its runtime contract, or its deployment configuration
 * changed. When the hashed surface matches the recorded deployment, deploy
 * is skipped.
 */

import { createHash } from "node:crypto";
import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const RECORD_RELATIVE_PATH = "docs/operations/gateway-deployment-record.json";

/** Workspace packages imported by services/gateway. Lockfile changes are not inputs. */
export const GATEWAY_DIRECT_PACKAGES = [
  "packages/adk",
  "packages/capability",
  "packages/connector-contracts",
  "packages/connector-utils",
  "packages/connectors",
  "packages/context-contracts",
  "packages/projection-engine",
  "packages/sdk",
  "packages/types",
  "packages/workbench-config",
];

export const GATEWAY_SERVICE_ROOTS = [
  "services/gateway",
  "services/admin",
  "services/billing",
  "services/tenants",
];

const SKIP_DIR = new Set([
  "node_modules",
  "dist",
  ".wrangler",
  "coverage",
  ".turbo",
]);

export const PRODUCTION_ROUTES = {
  prod: ["gateway.spineworkspace.com", "auth.spineworkspace.com"],
  test: ["gateway.test.spineworkspace.com", "auth.test.spineworkspace.com"],
};

export function decideDeployment(currentHash, recordedHash) {
  if (!recordedHash) {
    return { action: "deploy", reason: "no recorded gateway deployment for this environment" };
  }
  if (currentHash === recordedHash) {
    return {
      action: "skip",
      reason: "gateway source/config hash matches the deployed gateway source/config hash",
    };
  }
  return { action: "deploy", reason: "gateway source/config hash differs from the deployment record" };
}

export function hashBindingManifest(wranglerToml) {
  const lines = wranglerToml
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) =>
      /^(?:\[\[?(?:env\.)?(?:prod|test)\.)?(?:services|kv_namespaces|d1_databases|r2_buckets|queues|hyperdrive|routes|durable_objects|secrets_store_secrets)|^(?:binding|service|name|pattern|database_name|bucket_name|queue)\s*=/.test(
        line
      )
    );
  return sha256(lines.join("\n"));
}

export async function listGatewayInputFiles(root) {
  const files = [];
  for (const relative of [...GATEWAY_SERVICE_ROOTS, ...GATEWAY_DIRECT_PACKAGES]) {
    await walk(path.join(root, relative), root, files);
  }
  const migrationsDir = path.join(root, "sql-migrations");
  try {
    const entries = await readdir(migrationsDir);
    for (const entry of entries) {
      if (!/gateway/i.test(entry)) continue;
      const absolute = path.join(migrationsDir, entry);
      const info = await stat(absolute);
      if (info.isFile()) files.push(path.relative(root, absolute).split(path.sep).join("/"));
    }
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
  files.sort();
  return files;
}

export async function hashGatewaySurface(root) {
  const files = await listGatewayInputFiles(root);
  const hash = createHash("sha256");
  for (const relative of files) {
    const bytes = await readFile(path.join(root, relative));
    hash.update(relative);
    hash.update("\0");
    hash.update(bytes);
    hash.update("\0");
  }
  return { hash: hash.digest("hex"), files };
}

export function buildDeploymentRecord({
  existing,
  environment,
  sourceSha,
  sourceConfigHash,
  bindingManifestHash,
  artifactVersionId,
  deployedAt,
}) {
  const routes = PRODUCTION_ROUTES[environment];
  if (!routes) throw new Error(`Unknown gateway environment: ${environment}`);
  const next = {
    service: "spineworkspace-gateway",
    invariant:
      "Gateway is a long-lived trust boundary. Application builds consume it; they do not recreate it.",
    environments: { ...(existing?.environments ?? {}) },
  };
  next.environments[environment] = {
    sourceSha,
    sourceConfigHash,
    artifactVersionId,
    bindingManifestHash,
    deployedAt,
    productionRoute: routes[0],
    routes,
  };
  return next;
}

async function readRecord(root) {
  try {
    return JSON.parse(await readFile(path.join(root, RECORD_RELATIVE_PATH), "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

async function walk(absoluteDir, root, files) {
  let entries;
  try {
    entries = await readdir(absoluteDir, { withFileTypes: true });
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw error;
  }
  for (const entry of entries) {
    if (SKIP_DIR.has(entry.name)) continue;
    const absolute = path.join(absoluteDir, entry.name);
    if (entry.isDirectory()) {
      await walk(absolute, root, files);
      continue;
    }
    if (!entry.isFile()) continue;
    files.push(path.relative(root, absolute).split(path.sep).join("/"));
  }
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function argumentValue(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  return argv[index + 1];
}

async function main() {
  const argv = process.argv.slice(2);
  const root = path.resolve(argumentValue(argv, "--root") ?? process.cwd());
  const environment = argumentValue(argv, "--environment") ?? "prod";
  const surface = await hashGatewaySurface(root);
  const record = await readRecord(root);
  const recordedHash = record?.environments?.[environment]?.sourceConfigHash ?? "";
  const decision = decideDeployment(surface.hash, recordedHash);

  if (argv.includes("--write-record")) {
    if (decision.action === "skip") {
      console.log(`SKIP DEPLOY ${environment}: ${decision.reason}`);
      return;
    }
    const wrangler = await readFile(path.join(root, "services/gateway/wrangler.toml"), "utf8");
    const sourceSha = argumentValue(argv, "--sha") ?? "";
    const artifactVersionId =
      argumentValue(argv, "--artifact") ?? `gateway-${surface.hash.slice(0, 12)}`;
    const next = buildDeploymentRecord({
      existing: record,
      environment,
      sourceSha,
      sourceConfigHash: surface.hash,
      bindingManifestHash: hashBindingManifest(wrangler),
      artifactVersionId,
      deployedAt: new Date().toISOString(),
    });
    const destination = path.join(root, RECORD_RELATIVE_PATH);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`RECORDED ${destination}`);
    return;
  }

  const payload = {
    action: decision.action,
    reason: decision.reason,
    environment,
    sourceConfigHash: surface.hash,
    inputCount: surface.files.length,
  };
  console.log(JSON.stringify(payload));
  if (decision.action === "skip") console.log("SKIP DEPLOY");
  else console.log("DEPLOY");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}

void fileURLToPath;
