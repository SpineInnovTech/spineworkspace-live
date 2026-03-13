#!/usr/bin/env node
/**
 * IntegrateWise MCP stdio bridge: translates MCP JSON-RPC (stdio) to cloud REST
 * (GET /tools, POST /invoke). Use with Cursor MCP so the agent can list and call
 * IntegrateWise tools (Knowledge Bank, session) on cloud.
 *
 * Env: INTEGRATEWISE_MCP_URL (base, e.g. https://gateway.integratewise.ai/api/v1/connector),
 *      INTEGRATEWISE_MCP_TOKEN (Bearer), INTEGRATEWISE_TENANT_ID, INTEGRATEWISE_USER_ID (optional).
 */

import { createInterface } from 'readline';
import { randomUUID } from 'crypto';

const BASE = (process.env.INTEGRATEWISE_MCP_URL || '').trim() || 'https://gateway.integratewise.ai/api/v1/connector';
const TOKEN = (process.env.INTEGRATEWISE_MCP_TOKEN || '').trim();
const TENANT_ID = (process.env.INTEGRATEWISE_TENANT_ID || '').trim();
const USER_ID = (process.env.INTEGRATEWISE_USER_ID || '').trim() || 'mcp-bridge-user';

function log(...args) {
  const msg = ['[integratewise-mcp-bridge]', ...args].join(' ');
  process.stderr.write(msg + '\n');
}

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

async function fetchTools() {
  const url = `${BASE.replace(/\/$/, '')}/tools`;
  const res = await fetch(url, {
    headers: {
      Authorization: TOKEN ? `Bearer ${TOKEN}` : '',
      'x-tenant-id': TENANT_ID,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`GET /tools failed: ${res.status} ${t}`);
  }
  const data = await res.json();
  return data.tools || [];
}

async function invokeTool(name, args) {
  const url = `${BASE.replace(/\/$/, '')}/invoke`;
  const body = {
    request_id: randomUUID(),
    actor: {
      tenant_id: TENANT_ID,
      user_id: USER_ID,
      roles: ['Admin', 'Member'],
    },
    tool: { name, arguments: args || {} },
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: TOKEN ? `Bearer ${TOKEN}` : '',
      'x-tenant-id': TENANT_ID,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `POST /invoke failed: ${res.status}`);
  }
  return data;
}

function mapCloudToolToMCP(t) {
  return {
    name: t.name,
    description: t.description || t.name,
    inputSchema: t.input_schema || { type: 'object', properties: {} },
  };
}

function handleToolsList(id) {
  fetchTools()
    .then((tools) => {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          tools: tools.map(mapCloudToolToMCP),
        },
      });
    })
    .catch((err) => {
      log('tools/list error', err.message);
      send({
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: err.message },
      });
    });
}

function handleToolsCall(id, params) {
  const name = params?.name;
  const args = params?.arguments || {};
  if (!name) {
    send({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Missing tool name' } });
    return;
  }
  invokeTool(name, args)
    .then((data) => {
      const content = [];
      if (data.result?.content) {
        content.push(...data.result.content);
      } else if (data.result != null) {
        content.push({ type: 'text', text: JSON.stringify(data.result) });
      }
      if (data.error) {
        content.push({ type: 'text', text: `Error: ${data.error.message || JSON.stringify(data.error)}` });
      }
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: content.length ? content : [{ type: 'text', text: JSON.stringify(data) }],
          isError: data.status === 'error',
        },
      });
    })
    .catch((err) => {
      log('tools/call error', err.message);
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: err.message }],
          isError: true,
        },
      });
    });
}

function handleInitialize(id, params) {
  send({
    jsonrpc: '2.0',
    id,
    result: {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {},
      },
      serverInfo: {
        name: 'integratewise-cloud',
        version: '1.0.0',
      },
    },
  });
}

function handleRequest(msg) {
  const id = msg.id;
  const method = msg.method;
  const params = msg.params || {};
  if (method === 'initialize') {
    handleInitialize(id, params);
    return;
  }
  if (method === 'tools/list') {
    handleToolsList(id);
    return;
  }
  if (method === 'tools/call') {
    handleToolsCall(id, params);
    return;
  }
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return;
  }
  send({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not supported: ${method}` },
  });
}

function main() {
  if (!TOKEN || !TENANT_ID) {
    log('INTEGRATEWISE_MCP_TOKEN and INTEGRATEWISE_TENANT_ID are required. Set in env or Cursor MCP inputs.');
  }
  const rl = createInterface({ input: process.stdin, terminal: false });
  rl.on('line', (line) => {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    if (msg?.jsonrpc === '2.0' && msg.method !== undefined) {
      handleRequest(msg);
    }
  });
}

main();
