#!/usr/bin/env node
/**
 * Service inventory — what this repository deploys, from repository truth.
 *
 * Reads `services/*​/wrangler.toml` (only the keys the Console shows), `config/deployments/deployment-ownership.json`
 * and the MCP registry states, and writes `apps/platform/lib/services/service-inventory.generated.json` for the Service Manager.
 *
 * It records configuration, never runtime state: no Cloudflare API is called, no deployment is read and no health
 * is inferred. The Console renders "unverified" for anything that would need a live answer.
 *
 *   node scripts/services/build-service-inventory.mjs           write the inventory
 *   node scripts/services/build-service-inventory.mjs --check   fail when the committed file is stale
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const INVENTORY_PATH = "apps/platform/lib/services/service-inventory.generated.json";
/** The Gateway serves the same file; generating both from one run is what keeps them identical. */
export const GATEWAY_INVENTORY_PATH = "services/gateway/src/operations/service-inventory.generated.json";

/** Minimal wrangler reader: the top-level keys shown in the Console, `[env.*]` sections and binding blocks. */
export function parseWrangler(text) {
  const top = {};
  const environments = new Set();
  const environmentNames = {};
  let section = null;
  let bindings = 0;
  let serviceBindings = 0;
  for (const line of text.split("\n")) {
    const env = /^\[\[?env\.([a-z0-9-]+)[.\]]/.exec(line);
    if (env) environments.add(env[1]);
    // Track the section so an environment's own `name` is not mistaken for the top-level one.
    const header = /^\[([^\]]+)\]/.exec(line);
    if (header) {
      const match = /^env\.([a-z0-9-]+)$/.exec(header[1]);
      section = match ? match[1] : null;
    }
    if (/^\[\[/.test(line)) {
      bindings += 1;
      if (/^\[\[(env\.[a-z0-9-]+\.)?services\]\]/.test(line)) serviceBindings += 1;
    }
    const key = /^([a-z_]+)\s*=\s*(.+)$/.exec(line);
    if (!key) continue;
    const [, name, raw] = key;
    if (name === "name" || name === "account_id" || name === "main" || name === "compatibility_date") {
      const value = raw.replace(/\s+#.*$/, "").trim().replace(/^"|"$/g, "");
      if (name === "name" && section) {
        if (!(section in environmentNames)) environmentNames[section] = value;
      } else if (!(name in top)) {
        top[name] = value;
      }
    }
    if (name === "workers_dev") {
      const value = raw.replace(/\s+#.*$/, "").trim();
      if (!("workers_dev" in top)) top.workers_dev = value === "true";
    }
  }
  return { ...top, environments: [...environments].sort(), environmentNames, bindings: { total: bindings, service: serviceBindings } };
}

export function buildInventory(root = ROOT) {
  const ownership = JSON.parse(readFileSync(path.join(root, "config/deployments/deployment-ownership.json"), "utf8"));
  const registry = JSON.parse(readFileSync(path.join(root, "config/capabilities/mcp-global.json"), "utf8"));
  const units = new Map((ownership.units ?? []).map((unit) => [unit.config, unit]));
  const unmanaged = new Map((ownership.unmanaged?.wranglerConfigs ?? []).map((entry) => [entry.config, entry.reason]));
  const mcpStates = new Map((registry.servers ?? []).map((server) => [server.binding_key, server.state]));

  const services = readdirSync(path.join(root, "services"))
    .filter((name) => statSync(path.join(root, "services", name)).isDirectory())
    .map((name) => ({ name, config: `services/${name}/wrangler.toml` }))
    .filter((entry) => {
      try {
        return statSync(path.join(root, entry.config)).isFile();
      } catch {
        return false;
      }
    })
    .map(({ name, config }) => {
      const parsed = parseWrangler(readFileSync(path.join(root, config), "utf8"));
      const unit = units.get(config);
      // Several services deploy under an environment-specific Worker name; production is the identity
      // the account actually holds, so prefer it over the file's top-level default.
      const productionWorker = parsed.environmentNames?.production ?? parsed.environmentNames?.prod ?? null;
      return {
        id: name,
        worker: productionWorker ?? parsed.name ?? name,
        environmentNames: parsed.environmentNames ?? {},
        source: `services/${name}`,
        config,
        main: parsed.main ?? null,
        runtime: "cloudflare-worker",
        accountId: parsed.account_id ?? null,
        workersDev: parsed.workers_dev ?? null,
        compatibilityDate: parsed.compatibility_date ?? null,
        environments: parsed.environments,
        bindings: parsed.bindings,
        releaseUnit: Boolean(unit?.releaseTarget),
        ownershipNote: unit
          ? unit.releaseTarget
            ? `Release unit (${unit.tier ?? "tier unspecified"})`
            : "Listed as a unit but not a release target"
          : unmanaged.get(config) ?? "No ownership entry",
        mcpRegistryState: mcpStates.get(parsed.name) ?? null,
        deploymentAuthority: "bitbucket-pipelines",
        runtimeVerification: "unverified",
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    schema: "spineworkspace.service-inventory.v1",
    source: "services/*/wrangler.toml + config/deployments/deployment-ownership.json + config/capabilities/mcp-global.json",
    runtimeVerification: "unverified — no service-health API is called to produce this file",
    services,
  };
}

export function serialise(inventory) {
  return `${JSON.stringify(inventory, null, 2)}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const inventory = buildInventory();
  const serialised = serialise(inventory);
  const targets = [INVENTORY_PATH, GATEWAY_INVENTORY_PATH].map((rel) => path.join(ROOT, rel));
  if (process.argv.includes("--check")) {
    for (const [index, target] of targets.entries()) {
      if (readFileSync(target, "utf8") !== serialised) {
        console.error(`${[INVENTORY_PATH, GATEWAY_INVENTORY_PATH][index]} is stale — run node scripts/services/build-service-inventory.mjs`);
        process.exit(1);
      }
    }
    console.log(`${INVENTORY_PATH} and ${GATEWAY_INVENTORY_PATH} — OK (${inventory.services.length} services)`);
  } else {
    for (const [index, target] of targets.entries()) {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, serialised);
      console.log(`${[INVENTORY_PATH, GATEWAY_INVENTORY_PATH][index]} — wrote ${inventory.services.length} services`);
    }
  }
}
