#!/usr/bin/env node
/**
 * Read a Cloudflare MCP execute payload JSON file and print it to stdout.
 * Agent: pipe to CallDynamicTool(Cloudflare, execute, arguments=<parsed>).
 *
 * Usage: node scripts/p0-6-mcp-invoke-json.mjs /tmp/mcp-code-3-0.json
 */
import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/p0-6-mcp-invoke-json.mjs <payload.json>");
  process.exit(1);
}
process.stdout.write(fs.readFileSync(file, "utf8"));
