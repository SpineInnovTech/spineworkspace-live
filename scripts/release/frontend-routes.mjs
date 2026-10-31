// Custom-domain ownership is independent of Worker versions. Capture it before
// publishing so an unsuccessful release can restore the complete entry route.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const OWNERS = new Set(["spineworkspace-web", "spineworkspace-marketing"]);
export function routePlan(configs, current, targets) {
  const desired = new Map();
  for (const target of targets) {
    const config = configs[target];
    if (!config || !OWNERS.has(config.name)) throw new Error("Unknown frontend owner");
    for (const route of config.routes || []) {
      if (!route.custom_domain || !/^(?:[a-z0-9-]+\.)?spineworkspace\.com$/.test(route.pattern))
        throw new Error("Unexpected production frontend route");
      if (desired.has(route.pattern)) throw new Error("Duplicate frontend route");
      desired.set(route.pattern, config.name);
    }
  }
  // Include old routes removed by this release as well as newly attached ones.
  const affected = new Set([...desired.keys(), ...current
    .filter(domain => targets.some(target => configs[target].name === domain.service))
    .map(domain => domain.hostname)]);
  return [...affected].sort().map(hostname => {
    const before = current.find(domain => domain.hostname === hostname) || null;
    if (before && (!OWNERS.has(before.service) || before.environment !== "production"))
      throw new Error(`Unexpected route owner: ${hostname}`);
    // Only the declared web -> marketing solution-door cutover is admitted.
    const after = desired.get(hostname) || null;
    if (before && !after) throw new Error(`Route removal requires a coordinated frontend release: ${hostname}`);
    if (before && after && before.service !== after
      && !(before.service === "spineworkspace-web" && after === "spineworkspace-marketing"
        && hostname !== "spineworkspace.com" && hostname !== "www.spineworkspace.com"))
      throw new Error(`Unapproved route transfer: ${hostname}`);
    return { hostname, before, after };
  });
}

const RETRYABLE_HTTP_STATUS = new Set([429, 500, 502, 503, 504]);

export function cloudflareClient(
  env = process.env,
  fetchImpl = fetch,
  { maxAttempts = 3, retryDelayMs = 250 } = {},
) {
  if (env.CLOUDFLARE_ACCOUNT_ID !== ACCOUNT || !env.CLOUDFLARE_API_TOKEN)
    throw new Error("Expected production account authorization");
  return async (method, path, body) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const response = await fetchImpl(`https://api.cloudflare.com/client/v4${path}`, {
        method, redirect: "error", signal: AbortSignal.timeout(30000),
        headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      if (!response.ok) {
        if (RETRYABLE_HTTP_STATUS.has(response.status) && attempt < maxAttempts) {
          if (retryDelayMs > 0) {
            await new Promise(resolveDelay => setTimeout(resolveDelay, retryDelayMs * attempt));
          }
          continue;
        }
        throw new Error(`Cloudflare route operation failed (HTTP ${response.status})`);
      }
      const data = await response.json();
      if (!data.success) throw new Error("Cloudflare route operation rejected");
      return data.result;
    }
  };
}
const domainsPath = `/accounts/${ACCOUNT}/workers/domains`;
export function validateSnapshot(snapshot, target) {
  if (snapshot?.schema !== "spineworkspace/frontend-routes/v1" || snapshot.account !== ACCOUNT
    || typeof snapshot.zone !== "string" || !snapshot.zone
    || !Array.isArray(snapshot.targets) || !snapshot.targets.length
    || snapshot.targets.some(value => !["web", "marketing"].includes(value))
    || (target && (snapshot.targets.length !== 1 || snapshot.targets[0] !== target))
    || !Array.isArray(snapshot.routes) || !snapshot.routes.length)
    throw new Error("Invalid frontend route snapshot");
  const seen = new Set();
  for (const route of snapshot.routes) {
    if (!/^(?:[a-z0-9-]+\.)?spineworkspace\.com$/.test(route.hostname)
      || seen.has(route.hostname) || !OWNERS.has(route.after))
      throw new Error("Invalid frontend route snapshot record");
    seen.add(route.hostname);
    if (route.before !== null && (!route.before || !OWNERS.has(route.before.service)
      || route.before.hostname !== route.hostname || route.before.zone_id !== snapshot.zone
      || route.before.environment !== "production" || typeof route.before.enabled !== "boolean"
      || typeof route.before.previews_enabled !== "boolean"))
      throw new Error("Invalid original route owner");
  }
  return snapshot;
}
export async function snapshotRoutes(configs, targets, request) {
  const current = await request("GET", `${domainsPath}?zone_name=spineworkspace.com`);
  const routes = routePlan(configs, current, targets);
  const zones = await request("GET", "/zones?name=spineworkspace.com");
  if (zones.length !== 1) throw new Error("Expected one product DNS zone");
  for (const route of routes) {
    if (route.before) continue;
    const records = await request("GET", `/zones/${zones[0].id}/dns_records?name=${route.hostname}`);
    // Wrangler's noninteractive deploy overrides DNS by default. Never let it
    // replace a non-Worker origin that was not part of this approved cutover.
    if (records.length) throw new Error(`Existing DNS needs explicit cutover review: ${route.hostname}`);
  }
  return { schema: "spineworkspace/frontend-routes/v1", account: ACCOUNT,
    zone: zones[0].id, targets, routes, captured_at: new Date().toISOString() };
}
export async function verifyRoutes(snapshot, request, restored = false) {
  const current = await request("GET", `${domainsPath}?zone_name=spineworkspace.com`);
  for (const route of snapshot.routes) {
    const expected = restored ? route.before?.service || null : route.after;
    const actual = current.find(domain => domain.hostname === route.hostname);
    if ((actual?.service || null) !== expected) throw new Error(`Route ownership mismatch: ${route.hostname}`);
    if (actual && (actual.environment !== "production"
      || actual.enabled !== (restored ? route.before.enabled : true)
      || actual.previews_enabled !== (restored ? route.before.previews_enabled : false)))
      throw new Error(`Route flags mismatch: ${route.hostname}`);
  }
}
/** Code is activated on both existing Workers before the first domain moves. */
export async function applyRoutes(snapshot, request) {
  validateSnapshot(snapshot);
  // Refuse concurrent ownership/flag changes before the first route mutation.
  await verifyRoutes(snapshot, request, true);
  for (const route of snapshot.routes) {
    if (route.before?.service === route.after && route.before.enabled && !route.before.previews_enabled) continue;
    await request("PUT", domainsPath, {
      hostname: route.hostname, service: route.after, environment: "production",
      zone_id: snapshot.zone, enabled: true, previews_enabled: false,
    });
  }
  await verifyRoutes(snapshot, request);
}
export async function restoreRoutes(snapshot, request) {
  validateSnapshot(snapshot);
  const current = await request("GET", `${domainsPath}?zone_name=spineworkspace.com`);
  const failures = [];
  for (const route of [...snapshot.routes].reverse()) {
    try {
      const actual = current.find(domain => domain.hostname === route.hostname);
      if (actual && !OWNERS.has(actual.service)) throw new Error(`Route changed outside release: ${route.hostname}`);
      if (route.before) {
        const { hostname, service, zone_id, enabled, previews_enabled } = route.before;
        await request("PUT", domainsPath, { hostname, service, zone_id,
          ...(typeof enabled === "boolean" ? { enabled } : {}),
          ...(typeof previews_enabled === "boolean" ? { previews_enabled } : {}) });
      } else if (actual) {
        await request("DELETE", `${domainsPath}/${actual.id}`);
      }
    } catch (error) {
      failures.push(`${route.hostname}: ${error.message}`);
    }
  }
  if (failures.length) throw new Error(`Route restoration incomplete: ${failures.join('; ')}`);
  await verifyRoutes(snapshot, request, true);
}
async function main() {
  const [action, file, ...targets] = process.argv.slice(2);
  const request = cloudflareClient();
  if (action === "snapshot") {
    // Loading Wrangler emits proxy diagnostics; keep imports of the API client
    // silent for callers that return an exact version/message on stdout.
    const { experimental_readRawConfig } = await import("wrangler");
    const configs = Object.fromEntries(targets.map(target => {
      if (!["web", "marketing"].includes(target)) throw new Error("Unknown frontend target");
      return [target, experimental_readRawConfig({ config: `apps/${target}/wrangler.jsonc` }).rawConfig.env.prod];
    }));
    await writeFile(file, JSON.stringify(await snapshotRoutes(configs, targets, request), null, 2) + "\n");
  } else if (["apply", "verify", "restore", "validate"].includes(action)) {
    const snapshot = validateSnapshot(JSON.parse(await readFile(file, "utf8")), targets[0]);
    if (action === "apply") await applyRoutes(snapshot, request);
    else if (action === "restore") await restoreRoutes(snapshot, request);
    else if (action === "verify") await verifyRoutes(snapshot, request);
  } else throw new Error("Expected snapshot|apply|verify|restore|validate and receipt path");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
