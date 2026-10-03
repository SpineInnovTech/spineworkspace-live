#!/usr/bin/env node
/**
 * Emit Cloudflare MCP execute snippet for live D1 tenant_connections audit.
 *
 * Cloud agents without CLOUDFLARE_API_TOKEN can run this query via Cloudflare MCP
 * `execute`, then pipe the JSON into p0-6-d1-freeze-candidates.
 *
 * Usage:
 *   node scripts/p0-6-mcp-d1-query-snippet.mjs
 *   node scripts/p0-6-mcp-d1-query-snippet.mjs --json
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

const TENANT = "iw-customer-zero";
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const D1_ID = "ed1f534a-df1e-4783-8a74-8d6d70d067ff";

const SQL = `SELECT id, tenant_id, workspace_id, connector_id, connection_type, provider, status, owner_actor_id, authorization_status FROM tenant_connections WHERE tenant_id = '${TENANT}' ORDER BY provider`;

const mcpExecuteCode = `async () => {
  const d1Id = "${D1_ID}";
  const sql = ${JSON.stringify(SQL)};
  const res = await cloudflare.request({
    method: "POST",
    path: \`/accounts/\${accountId}/d1/database/\${d1Id}/query\`,
    body: { sql },
  });
  return {
    success: res.success,
    count: res.result?.[0]?.results?.length ?? 0,
    results: res.result?.[0]?.results ?? [],
    errors: res.errors,
  };
}`;

const report = {
  program: "P0.6-mcp-d1-query-snippet",
  tenant: TENANT,
  account_id: ACCOUNT_ID,
  database_id: D1_ID,
  sql: SQL,
  mcp_namespace: "Cloudflare",
  mcp_tool: "execute",
  mcp_account_id_arg: ACCOUNT_ID,
  mcp_execute_code: mcpExecuteCode,
  refresh_commands: [
    `# Save MCP execute output to a file, then:`,
    `node scripts/p0-6-d1-freeze-candidates.mjs --from-json docs/evidence/YYYY-MM-DD/mcp-d1-connections-snapshot.json --write-evidence docs/evidence/YYYY-MM-DD/p0-6-d1-freeze-candidates.json`,
    `# Or stdin (MCP wrapper with results[]):`,
    `cat mcp-output.json | node scripts/p0-6-d1-freeze-candidates.mjs --stdin-json --write-evidence docs/evidence/YYYY-MM-DD/p0-6-d1-freeze-candidates.json`,
  ],
  boundary: "Snippet only — does not call Cloudflare API from this process.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 Cloudflare MCP D1 query snippet ===");
  console.log(`tenant: ${TENANT}`);
  console.log(`account_id: ${ACCOUNT_ID}`);
  console.log(`database_id: ${D1_ID}`);
  console.log("");
  console.log("Cloudflare MCP → execute → account_id:", ACCOUNT_ID);
  console.log("");
  console.log(mcpExecuteCode);
  console.log("");
  console.log("After MCP returns, refresh evidence:");
  for (const line of report.refresh_commands) console.log(line);
}
