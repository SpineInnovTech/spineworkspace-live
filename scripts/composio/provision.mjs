#!/usr/bin/env node
/**
 * Provision one Composio auth config per toolkit for every SpineWorkspace user.
 *
 *   COMPOSIO_API_KEY=… node scripts/composio/provision.mjs            # dry run
 *   COMPOSIO_API_KEY=… node scripts/composio/provision.mjs --apply    # create
 *
 * Idempotent: toolkits that already have an enabled auth config are kept.
 * Writes infrastructure/config/connectors/composio-provisioning.json — the
 * reviewed record of which toolkit is connectable how, and which auth config
 * every user's connection goes through. No credential is read back or stored.
 */

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { composioClient, mapCatalog, planProvisioning } from "./lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const manifestPath = path.join(root, "infrastructure/config/connectors/composio-provisioning.json");
const apply = process.argv.includes("--apply");
const concurrency = 4;

async function catalogIds() {
  const source = await readFile(path.join(root, "packages/connectors/src/managed-provision.ts"), "utf8");
  return [...source.matchAll(/\{\s*id:\s*"([a-z0-9_-]+)"/g)].map((match) => match[1]);
}

async function main() {
  const client = composioClient({ apiKey: process.env.COMPOSIO_API_KEY });
  const [toolkits, configs, ids] = await Promise.all([
    client.listToolkits(),
    client.listAuthConfigs(),
    catalogIds(),
  ]);
  const plan = planProvisioning(toolkits, configs);
  const pending = plan.filter((row) => row.action === "create");
  const failures = [];

  if (apply) {
    let index = 0;
    async function worker() {
      while (index < pending.length) {
        const row = pending[index++];
        try {
          const created = await client.createAuthConfig(row.body);
          const id = created?.auth_config?.id;
          if (typeof id !== "string" || !id.startsWith("ac_")) throw new Error("invalid_create_reply");
          row.authConfigId = id;
          row.action = "created";
        } catch (error) {
          // Composio rejects a config whose scheme needs project-level fields
          // (e.g. Twilio's Account SID). That toolkit needs our own credentials.
          if (error.status === 400 && /Auth_Config_ValidationError/.test(error.message)) {
            row.tier = "developer-credential";
            row.action = "none";
            row.reason = String(error.detail ?? "").slice(0, 240) || null;
            continue;
          }
          row.action = "failed";
          row.error = error.message;
          failures.push({ slug: row.slug, error: error.message, requestId: error.requestId ?? null });
        }
      }
    }
    await Promise.all(Array.from({ length: concurrency }, worker));
  }

  const tally = (key, value) => plan.filter((row) => row[key] === value).length;
  const catalog = mapCatalog(ids, toolkits);
  const ready = new Map(plan.map((row) => [row.slug, row]));
  const manifest = {
    generatedAt: new Date().toISOString(),
    api: "composio-rest-v3.1",
    mode: apply ? "applied" : "dry-run",
    totals: {
      toolkits: plan.length,
      managed: tally("tier", "managed"),
      userCredential: tally("tier", "user-credential"),
      noAuth: tally("tier", "no-auth"),
      developerCredential: tally("tier", "developer-credential"),
      authConfigs: plan.filter((row) => row.authConfigId).length,
      failed: failures.length,
    },
    catalog: {
      source: "packages/connectors/src/managed-provision.ts",
      mapped: catalog.mapped.map((entry) => ({
        ...entry,
        tier: ready.get(entry.toolkit)?.tier ?? null,
        authConfigId: ready.get(entry.toolkit)?.authConfigId ?? null,
      })),
      unmapped: catalog.unmapped,
    },
    toolkits: plan.map(({ body, ...row }) => row),
  };
  // One toolkit per line keeps the record reviewable in diffs.
  const { toolkits: rows, ...head } = manifest;
  const body = JSON.stringify(head, null, 2).replace(/\n}$/, "");
  await writeFile(
    manifestPath,
    `${body},\n  "toolkits": [\n${rows.map((row) => `    ${JSON.stringify(row)}`).join(",\n")}\n  ]\n}\n`
  );

  console.log(JSON.stringify({ mode: manifest.mode, totals: manifest.totals, toCreate: pending.length,
    catalogMapped: catalog.mapped.length, catalogUnmapped: catalog.unmapped.length }, null, 2));
  if (failures.length) console.log(JSON.stringify({ failures: failures.slice(0, 25) }, null, 2));
  console.log(`manifest: ${path.relative(root, manifestPath)}`);
}

main().catch((error) => {
  console.error(JSON.stringify({ error: error.message, status: error.status ?? null }));
  process.exit(1);
});
