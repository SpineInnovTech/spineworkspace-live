// Custom-domain ownership is independent of Worker versions. Capture it before
// publishing so an unsuccessful release can restore the complete entry route.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const OWNERS = new Set(["spineworkspace-web", "spineworkspace-marketing", "spineworkspace-platform"]);
function permittedTransfer(hostname, before, after) {
  if (!before || before === after) return true;
  if (before !== "spineworkspace-web") return false;
  if (after === "spineworkspace-platform") return hostname === "platform.spineworkspace.com";
  return after === "spineworkspace-marketing" &&
    !["spineworkspace.com", "www.spineworkspace.com", "platform.spineworkspace.com"].includes(hostname);
}
export function routePlan(configs, current, targets) {
  const desired = new Map();
  for (const target of targets) {
    const config = configs[target];
    if (!config || !["web", "marketing", "platform"].includes(target) || config.name !== `spineworkspace-${target}`) throw new Error("Unknown frontend owner");
    for (const route of config.routes || []) {
      if (!route.custom_domain || !/^(?:[a-z0-9-]+\.)?spineworkspace\.com$/.test(route.pattern))
        throw new Error("Unexpected production frontend route");
      if (target === "platform" && route.pattern !== "platform.spineworkspace.com")
        throw new Error("Platform may own only its dedicated host");
      if (target !== "platform" && route.pattern === "platform.spineworkspace.com")
        throw new Error("Platform host requires the dedicated Platform owner");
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
    // Admit the existing solution-door cutover and only the dedicated Platform host.
    const after = desired.get(hostname) || null;
    if (before && !after) throw new Error(`Route removal requires a coordinated frontend release: ${hostname}`);
    if (!permittedTransfer(hostname, before?.service, after))
      throw new Error(`Unapproved route transfer: ${hostname}`);
    if (targets.includes("platform") && hostname !== "platform.spineworkspace.com" &&
      (!before || before.service !== after || before.enabled !== true || before.previews_enabled !== false))
      throw new Error(`Platform release cannot change another frontend host: ${hostname}`);
    return { hostname, before, after };
  });
}

export class CloudflareHttpError extends Error {
  constructor(status) {
    super(`Cloudflare operation failed (HTTP ${status})`);
    this.status = status;
  }
}
export function cloudflareClient(env = process.env, fetchImpl = fetch) {
  if (env.CLOUDFLARE_ACCOUNT_ID !== ACCOUNT || !env.CLOUDFLARE_API_TOKEN)
    throw new Error("Expected production account authorization");
  return async (method, path, body) => {
    const response = await fetchImpl(`https://api.cloudflare.com/client/v4${path}`, {
      method, redirect: "error", signal: AbortSignal.timeout(30000),
      headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw new CloudflareHttpError(response.status);
    const data = await response.json();
    if (!data.success) throw new Error("Cloudflare route operation rejected");
    return data.result;
  };
}
const domainsPath = `/accounts/${ACCOUNT}/workers/domains`;
const expectedDomain = (route, restored) => restored ? route.before : {
  hostname: route.hostname, service: route.after, enabled: true, previews_enabled: false,
};

// The account-level domains PUT cannot transfer an existing domain (HTTP 409).
// Use the same Worker-scoped changeset/records API as Wrangler. It replaces the
// Worker's domain set, so retain every unrelated production domain, in all zones.
async function writeOwnerRoutes(snapshot, owner, request, restored, blocked = new Set()) {
  const current = await request("GET", domainsPath);
  const routes = new Map(snapshot.routes.map(route => [route.hostname, route]));
  for (const domain of current) {
    if (routes.has(domain.hostname) && (!OWNERS.has(domain.service) || domain.environment !== "production")) {
      if (!restored) throw new Error(`Route changed outside release: ${domain.hostname}`);
      blocked.add(domain.hostname);
    }
  }
  const origins = new Map();
  for (const domain of current.filter(domain => domain.service === owner && domain.environment === "production")) {
    const route = routes.get(domain.hostname);
    const expected = route && expectedDomain(route, restored);
    // A failed takeover must not make the old owner delete the still-live host.
    if (blocked.has(domain.hostname) || !route || (expected && expected.service !== owner)) origins.set(domain.hostname, domain);
  }
  for (const route of snapshot.routes) {
    const expected = expectedDomain(route, restored);
    if (!blocked.has(route.hostname) && expected?.service === owner) origins.set(route.hostname, { ...expected, zone_id: snapshot.zone });
  }
  const records = [...origins.values()].map(({ hostname, zone_id, enabled, previews_enabled }) => {
    if (!zone_id || typeof enabled !== "boolean" || typeof previews_enabled !== "boolean")
      throw new Error(`Incomplete domain flags: ${hostname}`);
    return { hostname, zone_id, enabled, previews_enabled };
  });
  const workerPath = `/accounts/${ACCOUNT}/workers/scripts/${owner}/domains`;
  const changes = await request("POST", `${workerPath}/changeset?replace_state=true`, records);
  if (!["added", "updated", "removed", "conflicting"].every(key => Array.isArray(changes?.[key]))
    || changes.conflicting.length) throw new Error(`Unresolved domain changeset: ${owner}`);
  const changed = [...changes.added, ...changes.removed, ...changes.updated.filter(domain => domain.modified)];
  if (changed.some(domain => !routes.has(domain.hostname) || blocked.has(domain.hostname)))
    throw new Error(`Domain changeset exceeds release snapshot: ${owner}`);
  if (!changed.length) return;
  await request("PUT", `${workerPath}/records`, {
    override_scope: true, override_existing_origin: true, override_existing_dns_record: false,
    origins: records,
  });
}
export function validateSnapshot(snapshot, target) {
  if (snapshot?.schema !== "spineworkspace/frontend-routes/v1" || snapshot.account !== ACCOUNT
    || typeof snapshot.zone !== "string" || !snapshot.zone
    || !Array.isArray(snapshot.targets) || !snapshot.targets.length
    || snapshot.targets.some(value => !["web", "marketing", "platform"].includes(value))
    || (target && target !== "platform" && (snapshot.targets.length !== 1 || snapshot.targets[0] !== target))
    || (target === "platform" && !snapshot.targets.includes("platform"))
    || !Array.isArray(snapshot.routes) || !snapshot.routes.length)
    throw new Error("Invalid frontend route snapshot");
  const seen = new Set();
  for (const route of snapshot.routes) {
    if (!/^(?:[a-z0-9-]+\.)?spineworkspace\.com$/.test(route.hostname)
      || seen.has(route.hostname) || !OWNERS.has(route.after))
      throw new Error("Invalid frontend route snapshot record");
    if (!snapshot.targets.includes(route.after.replace("spineworkspace-", "")) ||
      (route.after === "spineworkspace-platform" && route.hostname !== "platform.spineworkspace.com") ||
      (route.hostname === "platform.spineworkspace.com" && route.after !== "spineworkspace-platform") ||
      !permittedTransfer(route.hostname, route.before?.service, route.after))
      throw new Error("Unapproved snapshot route transfer");
    if (snapshot.targets.includes("platform") && route.hostname !== "platform.spineworkspace.com" &&
      (!route.before || route.before.service !== route.after || route.before.enabled !== true || route.before.previews_enabled !== false))
      throw new Error("Platform snapshot includes an unrelated frontend change");
    seen.add(route.hostname);
    if (route.before !== null && (!route.before || !OWNERS.has(route.before.service)
      || route.before.hostname !== route.hostname || route.before.zone_id !== snapshot.zone
      || route.before.environment !== "production" || typeof route.before.enabled !== "boolean"
      || typeof route.before.previews_enabled !== "boolean"))
      throw new Error("Invalid original route owner");
  }
  if (target === "platform") {
    const routes = snapshot.routes.filter(route => route.hostname === "platform.spineworkspace.com" && route.after === "spineworkspace-platform");
    if (routes.length !== 1) throw new Error("Platform rollback requires its dedicated route evidence");
    return { ...snapshot, targets: ["platform"], routes };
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
  const owners = new Set(snapshot.routes.filter(route => route.before?.service !== route.after
    || !route.before.enabled || route.before.previews_enabled).map(route => route.after));
  for (const owner of owners) await writeOwnerRoutes(snapshot, owner, request, false);
  await verifyRoutes(snapshot, request);
}
export async function restoreRoutes(snapshot, request) {
  validateSnapshot(snapshot);
  const failures = [];
  const blocked = new Set();
  // Restore Web's transferred hosts before pruning newly created Marketing hosts.
  const owners = [...new Set(snapshot.routes.flatMap(route => [route.before?.service, route.after]).filter(Boolean))].sort().reverse();
  for (const owner of owners) {
    try {
      await writeOwnerRoutes(snapshot, owner, request, true, blocked);
    } catch (error) {
      failures.push(`${owner}: ${error.message}`);
    }
  }
  if (blocked.size) failures.push(`Route changed outside release: ${[...blocked].join(", ")}`);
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
      if (!["web", "marketing", "platform"].includes(target)) throw new Error("Unknown frontend target");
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
