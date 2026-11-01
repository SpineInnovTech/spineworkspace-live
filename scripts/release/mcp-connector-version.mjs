import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { experimental_readRawConfig } from "wrangler";
import { cloudflareClient } from "./frontend-routes.mjs";

function normalizedIssuer(value) {
  let url;
  try { url = new URL(value); }
  catch { throw new Error("MCP connector and Gateway require a valid Neon Auth issuer URL"); }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
    throw new Error("MCP connector and Gateway require an HTTPS Neon Auth issuer without credentials or query");
  return url.toString().replace(/\/+$/, "");
}

/** Check the production issuer, membership store and private memory reader. */
export function assertMcpConnectorSourceBindings(connectorConfig, gatewayConfig) {
  const connector = connectorConfig?.env?.prod;
  const gateway = gatewayConfig?.env?.prod;
  const issuer = connector?.vars?.NEON_AUTH_URL;
  const gatewayIssuer = gateway?.vars?.NEON_AUTH_URL;
  const db = connector?.d1_databases?.find(item => item.binding === "DB")?.database_id;
  const gatewayDb = gateway?.d1_databases?.find(item => item.binding === "DB")?.database_id;
  if (!issuer || !gatewayIssuer || normalizedIssuer(issuer) !== normalizedIssuer(gatewayIssuer)
    || !db || !gatewayDb || db !== gatewayDb)
    throw new Error("MCP connector source Neon issuer or D1 membership store is inconsistent with Gateway");
  const memory = connector.services?.find(item => item.binding === "CONTINUITY_MEMORY");
  if (memory?.service !== "spineworkspace-continuity" || memory.entrypoint !== "MemoryReadService")
    throw new Error("MCP connector source CONTINUITY_MEMORY must select the production MemoryReadService entrypoint");
  return { issuer, db, memoryService: memory.service, memoryEntrypoint: memory.entrypoint };
}

/** A healthy endpoint alone cannot prove the deployed Worker has these bindings. */
export function assertMcpConnectorBindings(version, connectorConfig, gatewayConfig) {
  const { issuer, db, memoryService, memoryEntrypoint } = assertMcpConnectorSourceBindings(connectorConfig, gatewayConfig);
  const bindings = version?.resources?.bindings ?? [];
  const auth = bindings.find(item => item.name === "NEON_AUTH_URL");
  if (auth?.type !== "plain_text" || auth.text !== issuer)
    throw new Error("Active MCP connector version missing or mismatching NEON_AUTH_URL");
  const membership = bindings.find(item => item.name === "DB");
  if (membership?.type !== "d1" || (membership.database_id ?? membership.id) !== db)
    throw new Error("Active MCP connector version missing or mismatching DB membership binding");
  const memory = bindings.find(item => item.name === "CONTINUITY_MEMORY");
  if (memory?.type !== "service" || memory.service !== memoryService || memory.entrypoint !== memoryEntrypoint)
    throw new Error("Active MCP connector version missing or mismatching private CONTINUITY_MEMORY binding");
}

async function main() {
  const action = process.argv[2];
  const connectorConfig = experimental_readRawConfig({ config: "services/mcp-connector/wrangler.toml" }).rawConfig;
  const gatewayConfig = experimental_readRawConfig({ config: "services/gateway/wrangler.toml" }).rawConfig;
  assertMcpConnectorSourceBindings(connectorConfig, gatewayConfig);
  if (action === "source") return;
  if (!/^[a-f0-9-]{36}$/.test(action || ""))
    throw new Error("Expected source or an active MCP connector version ID");
  const request = cloudflareClient();
  const version = await request("GET",
    `/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts/spineworkspace-mcp-connector/versions/${action}`);
  assertMcpConnectorBindings(version, connectorConfig, gatewayConfig);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
