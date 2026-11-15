#!/usr/bin/env node
/**
 * Batch runner: prints MCP Cloudflare execute payloads for KV chunk uploads.
 * Agent should invoke CallDynamicTool(Cloudflare, execute) for each printed JSON line.
 *
 * Usage:
 *   node scripts/p0-6-run-kv-upload-batch.mjs list
 *   node scripts/p0-6-run-kv-upload-batch.mjs emit 1 0
 */
import fs from "node:fs";

const ACCOUNT = "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const CHUNKS = [1, 2, 3, 4, 5];
const PARTS = [0, 1, 2];

function payloadPath(chunk, part) {
  return `/tmp/mcp-code-${chunk}-${part}.json`;
}

function assemblePath(chunk) {
  return `/tmp/mcp-assemble-${chunk}.json`;
}

const cmd = process.argv[2];

if (cmd === "list") {
  for (const c of CHUNKS) {
    for (const p of PARTS) console.log(`part ${c}/${p}: ${payloadPath(c, p)}`);
    console.log(`assemble ${c}: ${assemblePath(c)}`);
  }
  process.exit(0);
}

if (cmd === "emit") {
  const chunk = Number(process.argv[3]);
  const part = process.argv[4];
  const file =
    part === "assemble" ? assemblePath(chunk) : payloadPath(chunk, Number(part));
  if (!fs.existsSync(file)) {
    console.error("missing", file);
    process.exit(1);
  }
  process.stdout.write(fs.readFileSync(file, "utf8"));
  process.exit(0);
}

console.error("Usage: list | emit <chunk> <part|assemble>");
process.exit(1);
