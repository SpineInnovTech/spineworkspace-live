import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { experimental_readRawConfig } from "wrangler";
import { cloudflareClient } from "./frontend-routes.mjs";

const binding = (version, name) => version?.resources?.bindings?.find(item => item.name === name);

/** Confirm the active public MCP worker has the source issuer and Gateway membership store. */
export function assertMcpGatewayBindings(version, mcpConfig, gatewayConfig) {
  const mcpLane = mcpConfig?.env?.production;
  const gatewayLane = gatewayConfig?.env?.prod;
  const expectedAuthUrl = mcpLane?.vars?.NEON_AUTH_URL;
  const expectedDb = mcpLane?.d1_databases?.find(item => item.binding === "DB")?.database_id;
  const gatewayDb = gatewayLane?.d1_databases?.find(item => item.binding === "DB")?.database_id;
  if (!expectedAuthUrl || !expectedDb || !gatewayDb || expectedDb !== gatewayDb)
    throw new Error("MCP gateway source membership store or Neon issuer is inconsistent with Gateway");
  const auth = binding(version, "NEON_AUTH_URL");
  if (auth?.type !== "plain_text" || auth.text !== expectedAuthUrl)
    throw new Error("Active MCP gateway version missing or mismatching NEON_AUTH_URL");
  const db = binding(version, "DB");
  if (db?.type !== "d1" || (db.database_id ?? db.id) !== expectedDb)
    throw new Error("Active MCP gateway version missing or mismatching DB membership binding");
}

async function main() {
  const versionId = process.argv[2];
  if (!/^[a-f0-9-]{36}$/.test(versionId || ""))
    throw new Error("Expected an active MCP gateway version ID");
  const mcpConfig = experimental_readRawConfig({ config: "apps/mcp-servers/wrangler.toml" }).rawConfig;
  const gatewayConfig = experimental_readRawConfig({ config: "services/gateway/wrangler.toml" }).rawConfig;
  const request = cloudflareClient();
  const version = await request("GET",
    `/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-mcp-gateway/versions/${versionId}`);
  assertMcpGatewayBindings(version, mcpConfig, gatewayConfig);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
