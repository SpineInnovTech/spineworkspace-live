#!/usr/bin/env node

/**
 * IW Spine Network CLI — stdio transport for local AI tools
 *
 * Usage:
 *   npx iw-spine-network
 *   iw-spine-mcp --gateway-url https://gateway.integratewise.ai --api-key YOUR_KEY
 */

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createSpineMcpServer } from "./index.js";

async function main() {
  const args = process.argv.slice(2);

  const gatewayUrl =
    args.find((_, i, a) => a[i - 1] === "--gateway-url") ||
    process.env.IW_GATEWAY_URL ||
    "https://gateway.integratewise.ai";

  const apiKey =
    args.find((_, i, a) => a[i - 1] === "--api-key") ||
    process.env.IW_API_KEY;

  const tenantId =
    args.find((_, i, a) => a[i - 1] === "--tenant-id") ||
    process.env.IW_TENANT_ID;

  const server = createSpineMcpServer({
    gatewayUrl,
    apiKey,
    tenantId,
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("IntegrateWise Spine Network server started");
  console.error(`Gateway: ${gatewayUrl}`);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
