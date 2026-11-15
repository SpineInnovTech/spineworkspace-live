#!/usr/bin/env node
/** Print Cloudflare MCP execute arguments JSON for CallDynamicTool. */
import fs from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/p0-6-mcp-exec-json.mjs <payload.json>');
  process.exit(1);
}
process.stdout.write(fs.readFileSync(file, 'utf8'));
