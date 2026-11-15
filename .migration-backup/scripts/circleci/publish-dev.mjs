import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { experimental_readRawConfig } from "wrangler";

// Root configurations are historical and several have the live prod identity.
// Never infer a remote development target from a script name or comment.
export function assertDevTarget(config) {
  const dev = config.env?.dev;
  if (!dev || typeof dev.name !== "string" || !dev.name.endsWith("-dev"))
    throw new Error("Remote dev requires an explicit env.dev Worker ending in -dev; use local development until it is configured");
  if (dev.name === config.name || dev.name === config.env?.prod?.name)
    throw new Error("Development and production cannot share a Worker identity");
  for (const route of [dev.route ?? config.route, ...(dev.routes ?? config.routes ?? [])].filter(Boolean)) {
    const host = (typeof route === "string" ? route : route.pattern)
      ?.replace(/^https?:\/\//, "").split("/")[0];
    if (!host?.endsWith(".dev.spineworkspace.com") || host.includes("*"))
      throw new Error("Remote dev routes must be explicit development subdomains");
  }
  for (const [field, id] of [["d1_databases", "database_id"], ["kv_namespaces", "id"],
    ["r2_buckets", "bucket_name"], ["hyperdrive", "id"], ["vectorize", "index_name"]]) {
    const productionIds = new Set([...(config[field] || []), ...(config.env?.prod?.[field] || [])].map(b => b[id]));
    if ((dev[field] || []).some(b => productionIds.has(b[id])))
      throw new Error(`Remote dev must not bind production ${field}`);
  }
  if ((dev.services || []).some(b => !b.service?.endsWith("-dev")))
    throw new Error("Remote dev service bindings must target development Workers");
  for (const bindings of [dev.queues?.producers, dev.queues?.consumers]) {
    if ((bindings || []).some(b => !b.queue?.endsWith("-dev") || (b.dead_letter_queue && !b.dead_letter_queue.endsWith("-dev"))))
      throw new Error("Remote dev queue bindings must target development queues");
  }
  return dev.name;
}

export const DEV_PUBLICATION_RETIRED = "Remote dev Worker publication is retired (2026-11-03): production is the only hosted Worker fleet. " +
  "Verify with fixtures, CI and Vercel Preview on dev, then use the protected production release (docs/operations/circleci-daily-release-policy.md).";

export async function publishDev(service, dryRun = "true", deps = {}) {
  if (!["gateway", "intelligence", "pipeline"].includes(service) || !["true", "false"].includes(dryRun))
    throw new Error("Expected gateway|intelligence|pipeline and true|false dry-run");
  // Founder decision 2026-11-03: production is the only hosted Worker fleet.
  // Dry runs still validate dev configuration; live remote dev publication is
  // retired rather than allowed to create a partially bound, unisolated Worker.
  if (dryRun === "false") throw new Error(DEV_PUBLICATION_RETIRED);
  const root = deps.root || resolve(import.meta.dirname, "../..");
  const config = `services/${service}/wrangler.toml`;
  assertDevTarget((deps.readConfig || (() => experimental_readRawConfig({ config: resolve(root, config) }).rawConfig))());
  const args = ["exec", "wrangler", "deploy", "-c", config, "--env", "dev", ...(dryRun === "true" ? ["--dry-run"] : [])];
  const run = deps.run || ((command, commandArgs) => new Promise((res, rej) => {
    const child = spawn(command, commandArgs, { cwd: root, stdio: "inherit" });
    child.once("error", rej);
    child.once("exit", code => code === 0 ? res() : rej(new Error("Development deploy failed")));
  }));
  await run("pnpm", args);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  publishDev(...process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
