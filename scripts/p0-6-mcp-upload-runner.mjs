#!/usr/bin/env node
/**
 * Upload remaining KV chunks via Cloudflare MCP execute payloads on disk.
 * Prints one JSON payload per line for agent CallDynamicTool(Cloudflare, execute).
 *
 * Usage:
 *   node scripts/p0-6-mcp-upload-runner.mjs remaining   # chunks 3-5 parts+assemble
 *   node scripts/p0-6-mcp-upload-runner.mjs verify      # verify all chunk keys
 *   node scripts/p0-6-mcp-upload-runner.mjs deploy      # print deploy payload path
 */
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const ACCOUNT = "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const NS = "18aa20dfeb304f0ba592d9070964dd31";
const PREFIX = "p06-context-fetch-v2";

function payloadPath(chunk, part) {
  return `/tmp/mcp-code-${chunk}-${part}.json`;
}

function assemblePath(chunk) {
  return `/tmp/mcp-assemble-${chunk}.json`;
}

function readPayload(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function bundleStringHash(b64) {
  let hash = 0;
  for (let i = 0; i < b64.length; i++) {
    hash = ((hash * 31 + b64.charCodeAt(i)) >>> 0);
  }
  return hash;
}

function verifyCode() {
  const b64Path = process.env.B64_PATH ?? "/tmp/context-fetch-gzip.b64";
  const b64 = fs.readFileSync(b64Path, "utf8").trim();
  const expectedHash = bundleStringHash(b64);
  const expectedTotal = b64.length;
  return `async () => {
  const ns = ${JSON.stringify(NS)};
  const expected = { 0: 15000, 1: 15000, 2: 15000, 3: 15000, 4: 15000, 5: 15000, 6: 2160 };
  const out = [];
  let total = 0;
  let hash = 0;
  for (const [idx, len] of Object.entries(expected)) {
    const key = ${JSON.stringify(PREFIX)} + '/chunk/' + idx;
    try {
      const res = await cloudflare.request({
        method: 'GET',
        path: '/accounts/' + accountId + '/storage/kv/namespaces/' + ns + '/values/' + encodeURIComponent(key)
      });
      const val = res.success ? String(res.result) : '';
      const actual = val.length;
      total += actual;
      for (let i = 0; i < val.length; i++) hash = ((hash * 31 + val.charCodeAt(i)) >>> 0);
      out.push({ chunk: Number(idx), success: res.success, expected: len, actual, ok: actual === len });
    } catch (e) {
      out.push({ chunk: Number(idx), success: false, error: String(e) });
    }
  }
  const expected_hash = ${expectedHash};
  const expected_total = ${expectedTotal};
  return { chunks: out, total, expected_total, hash, expected_hash, all_ok: out.every(c => c.ok) && total === expected_total && hash === expected_hash };
}`;
}

const cmd = process.argv[2];

if (cmd === "remaining") {
  for (const chunk of [3, 4, 5]) {
    for (const part of [0, 1, 2]) {
      const file = payloadPath(chunk, part);
      if (!fs.existsSync(file)) {
        console.error("missing", file);
        process.exit(1);
      }
      console.log(JSON.stringify(readPayload(file)));
    }
    const afile = assemblePath(chunk);
    if (!fs.existsSync(afile)) {
      console.error("missing", afile);
      process.exit(1);
    }
    console.log(JSON.stringify(readPayload(afile)));
  }
  process.exit(0);
}

if (cmd === "verify") {
  console.log(JSON.stringify({ account_id: ACCOUNT, code: verifyCode() }));
  process.exit(0);
}

if (cmd === "deploy") {
  const out = spawnSync(
    "node",
    ["scripts/p0-6-mcp-kv-staged-deploy-context-fetch.mjs", "--print-deploy"],
    { encoding: "utf8", cwd: "/workspace" }
  );
  if (out.status !== 0) {
    console.error(out.stderr || out.stdout);
    process.exit(out.status || 1);
  }
  process.stdout.write(out.stdout.trim());
  process.exit(0);
}

console.error("Usage: remaining | verify | deploy");
process.exit(1);
