#!/usr/bin/env node
/**
 * Test MCP connector /tools and optional figma.get_file /invoke.
 * Usage:
 *   node scripts/test-mcp-figma.mjs
 *   MCP_CONNECTOR_API_KEY=your-key node scripts/test-mcp-figma.mjs
 *   FIGMA_FILE_KEY=abc node scripts/test-mcp-figma.mjs
 */
const BASE_URL = process.env.BASE_URL || 'https://gateway.integratewise.ai';
const API_KEY = process.env.MCP_CONNECTOR_API_KEY;
const TENANT_ID = process.env.TENANT_ID || 'test-tenant-001';
const FIGMA_FILE_KEY = process.env.FIGMA_FILE_KEY;

const TOOLS_URL = `${BASE_URL}/api/v1/connector/tools`;
const INVOKE_URL = `${BASE_URL}/api/v1/connector/invoke`;

if (!API_KEY) {
  console.error('Set MCP_CONNECTOR_API_KEY');
  process.exit(1);
}

const headers = {
  'Authorization': `Bearer ${API_KEY}`,
  'x-tenant-id': TENANT_ID,
  'Content-Type': 'application/json',
};

async function main() {
  console.log('=== MCP Figma test ===');
  console.log('BASE_URL:', BASE_URL);
  console.log('TOOLS_URL:', TOOLS_URL);
  console.log('');

  try {
    console.log('--- GET /tools ---');
    const toolsRes = await fetch(TOOLS_URL, { method: 'GET', headers });
    const toolsBody = await toolsRes.text();
    console.log('Status:', toolsRes.status, toolsRes.statusText);
    try {
      console.log(JSON.stringify(JSON.parse(toolsBody), null, 2));
    } catch {
      console.log(toolsBody);
    }
    console.log('');

    if (FIGMA_FILE_KEY) {
      console.log('--- POST /invoke figma.get_file ---');
      const invokeRes = await fetch(INVOKE_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          request_id: `test-${Date.now()}`,
          actor: { tenant_id: TENANT_ID, user_id: 'test-user', roles: ['Admin'] },
          tool: { name: 'figma.get_file', arguments: { file_key: FIGMA_FILE_KEY, depth: 1 } },
        }),
      });
      const invokeBody = await invokeRes.text();
      console.log('Status:', invokeRes.status, invokeRes.statusText);
      try {
        console.log(JSON.stringify(JSON.parse(invokeBody), null, 2));
      } catch {
        console.log(invokeBody);
      }
    } else {
      console.log('--- Skipping Figma invoke (set FIGMA_FILE_KEY to test) ---');
    }
    console.log('');
    console.log('Done.');
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
