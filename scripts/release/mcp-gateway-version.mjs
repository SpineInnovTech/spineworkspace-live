import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";

const binding = (version, name) => version?.resources?.bindings?.find(item => item.name === name);

function normalizedAuthUrl(value) {
  let url;
  try { url = new URL(value); }
  catch { throw new Error("MCP gateway and Gateway require a valid Neon Auth issuer URL"); }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
    throw new Error("MCP gateway and Gateway require an HTTPS Neon Auth issuer without credentials or query");
  return url.toString().replace(/\/+$/, "");
}

/** Check source bindings against the Gateway before any production mutation. */
export function assertMcpGatewaySourceBindings(mcpConfig, gatewayConfig) {
  const mcpLane = mcpConfig?.env?.production;
  const gatewayLane = gatewayConfig?.env?.prod;
  const expectedAuthUrl = mcpLane?.vars?.NEON_AUTH_URL;
  const gatewayAuthUrl = gatewayLane?.vars?.NEON_AUTH_URL;
  const expectedDb = mcpLane?.d1_databases?.find(item => item.binding === "DB")?.database_id;
  const gatewayDb = gatewayLane?.d1_databases?.find(item => item.binding === "DB")?.database_id;
  if (!expectedAuthUrl || !gatewayAuthUrl
    || normalizedAuthUrl(expectedAuthUrl) !== normalizedAuthUrl(gatewayAuthUrl)
    || !expectedDb || !gatewayDb || expectedDb !== gatewayDb)
    throw new Error("MCP gateway source membership store or Neon issuer is inconsistent with Gateway");
  return { expectedAuthUrl, expectedDb };
}

/** Confirm the deployed version has the source issuer and Gateway membership store. */
export function assertMcpGatewayBindings(version, mcpConfig, gatewayConfig) {
  const { expectedAuthUrl, expectedDb } = assertMcpGatewaySourceBindings(mcpConfig, gatewayConfig);
  const auth = binding(version, "NEON_AUTH_URL");
  if (auth?.type !== "plain_text" || auth.text !== expectedAuthUrl)
    throw new Error("Active MCP gateway version missing or mismatching NEON_AUTH_URL");
  const db = binding(version, "DB");
  if (db?.type !== "d1" || (db.database_id ?? db.id) !== expectedDb)
    throw new Error("Active MCP gateway version missing or mismatching DB membership binding");
}

/** A normal release may only update the existing public domain owner. */
export function assertMcpGatewayDomain(domains, mcpConfig) {
  const lane = mcpConfig?.env?.production;
  const hostname = "mcp-gateway.spineworkspace.com";
  const routes = lane?.routes ?? [];
  if (lane?.name !== "spineworkspace-mcp-gateway" || routes.length !== 1
    || routes[0].pattern !== hostname || routes[0].custom_domain !== true)
    throw new Error("MCP gateway production route does not match the expected custom domain");
  const matches = domains?.filter(domain => domain.hostname === hostname) ?? [];
  if (matches.length !== 1 || matches[0].service !== lane.name
    || matches[0].environment !== "production" || matches[0].enabled !== true
    || matches[0].previews_enabled !== false)
    throw new Error("MCP gateway custom domain is absent or has an unexpected production owner/flags; first deployment needs separate review");
}

/**
 * Verify each configured resource before a production mutation. Resource
 * lookups validate the returned identity, not just the HTTP status. The
 * per-instance AI Search GET avoids paginated list results.
 */
export async function assertMcpGatewayProductionResources(mcpConfig, accountId, request) {
  const prod = mcpConfig?.env?.production;
  if (!prod) throw new Error("MCP gateway production environment not found in config");

  for (const kv of prod.kv_namespaces ?? []) {
    const namespace = await request("GET", `/accounts/${accountId}/storage/kv/namespaces/${encodeURIComponent(kv.id)}`)
      .catch(err => {
        throw new Error(`MCP gateway production KV namespace for binding ${kv.binding} (${kv.id}) not found: ${err.message}`);
      });
    if (!kv.id || namespace?.id !== kv.id)
      throw new Error(`MCP gateway production KV binding ${kv.binding} returned a missing or mismatched namespace`);
  }

  if ((prod.services ?? []).length > 0) {
    const scripts = await request("GET", `/accounts/${accountId}/workers/scripts`)
      .catch(err => {
        throw new Error(`Cannot list production Workers for MCP gateway preflight: ${err.message}`);
      });
    if (!Array.isArray(scripts))
      throw new Error("Cannot list production Workers for MCP gateway preflight: invalid response");
    const scriptNames = new Set(scripts.map(s => s?.id).filter(id => typeof id === "string" && id));
    for (const svc of prod.services) {
      if (!svc.service || !scriptNames.has(svc.service))
        throw new Error(`MCP gateway production service binding ${svc.binding} targets missing Worker: ${svc.service}`);
    }
  }

  for (const vec of prod.vectorize ?? []) {
    const index = await request("GET", `/accounts/${accountId}/vectorize/v2/indexes/${encodeURIComponent(vec.index_name)}`)
      .catch(err => {
        throw new Error(`MCP gateway production Vectorize index for binding ${vec.binding} (${vec.index_name}) not found: ${err.message}`);
      });
    if (!vec.index_name || index?.name !== vec.index_name)
      throw new Error(`MCP gateway production Vectorize binding ${vec.binding} returned a missing or mismatched index`);
  }

  for (const ai of prod.ai_search ?? []) {
    const instance = await request("GET", `/accounts/${accountId}/ai-search/instances/${encodeURIComponent(ai.instance_name)}`)
      .catch(err => {
        throw new Error(`MCP gateway production AI_SEARCH binding ${ai.binding} (${ai.instance_name}) not found: ${err.message}`);
      });
    if (!ai.instance_name || instance?.id !== ai.instance_name)
      throw new Error(`MCP gateway production AI_SEARCH binding ${ai.binding} targets missing or mismatched instance: ${ai.instance_name}`);
  }
}

async function main() {
  const { experimental_readRawConfig } = await import("wrangler");
  const action = process.argv[2];
  const mcpConfig = experimental_readRawConfig({ config: "services/mcp-gateway/wrangler.toml" }).rawConfig;
  const gatewayConfig = experimental_readRawConfig({ config: "services/gateway/wrangler.toml" }).rawConfig;
  assertMcpGatewaySourceBindings(mcpConfig, gatewayConfig);
  const request = cloudflareClient();
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const domains = await request("GET",
    `/accounts/${accountId}/workers/domains?zone_name=spineworkspace.com`);
  assertMcpGatewayDomain(domains, mcpConfig);
  await assertMcpGatewayProductionResources(mcpConfig, accountId, request);
  if (action === "preflight") return;
  const versionId = action;
  if (!/^[a-f0-9-]{36}$/.test(versionId || ""))
    throw new Error("Expected preflight or an active MCP gateway version ID");
  const version = await request("GET",
    `/accounts/${accountId}/workers/scripts/spineworkspace-mcp-gateway/versions/${versionId}`);
  assertMcpGatewayBindings(version, mcpConfig, gatewayConfig);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
