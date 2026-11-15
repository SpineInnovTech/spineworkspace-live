#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const out = execFileSync("node", ["scripts/p0-6-mcp-d1-query-snippet.mjs", "--json"], {
  cwd: root,
  encoding: "utf8",
});
const report = JSON.parse(out);
assert.equal(report.tenant, "iw-customer-zero");
assert.ok(report.mcp_execute_code.includes("tenant_connections"));
assert.ok(report.mcp_execute_code.includes("ed1f534a-df1e-4783-8a74-8d6d70d067ff"));
assert.equal(report.mcp_tool, "execute");

console.log("p0-6-mcp-d1-query-snippet.test.mjs — 4/4 pass");
