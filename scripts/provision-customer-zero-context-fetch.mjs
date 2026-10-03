#!/usr/bin/env node
/**
 * Apply Customer Zero context-fetch D1 provisioning (tenant_id alignment + view seed).
 *
 * Usage:
 *   node scripts/provision-customer-zero-context-fetch.mjs --remote
 *   node scripts/provision-customer-zero-context-fetch.mjs --local
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const remote = process.argv.includes("--remote");
const flag = remote ? "--remote" : "--local";
const sqlPath = join(
  root,
  "services/context-fetch/migrations/0003_customer_zero_tenant_and_views.sql"
);
const sql = readFileSync(sqlPath, "utf8");

const statements = sql
  .split(";")
  .map((s) => s.trim())
  .filter((s) => s && !s.startsWith("--") && s !== "PRAGMA foreign_keys = ON");

console.log(`\n▶ Customer Zero context-fetch provision (${flag}) — ${statements.length} statements\n`);

for (const statement of statements) {
  const preview = statement.replace(/\s+/g, " ").slice(0, 80);
  console.log(`  … ${preview}`);
  execFileSync(
    "npx",
    [
      "wrangler",
      "d1",
      "execute",
      "spineworkspace-spine-cache",
      flag,
      "--command",
      statement,
    ],
    { cwd: join(root, "services/context-fetch"), stdio: "inherit" }
  );
}

const verifySql = `
SELECT tenant_id, status FROM tenants WHERE id = 'iw-customer-zero';
SELECT view_id, department_key, status FROM tenant_view_registry WHERE tenant_id = 'iw-customer-zero';
`.replace(/\n/g, " ");

console.log("\n▶ Verify\n");
execFileSync(
  "npx",
  ["wrangler", "d1", "execute", "spineworkspace-spine-cache", flag, "--command", verifySql],
  { cwd: join(root, "services/context-fetch"), stdio: "inherit" }
);

console.log("\n✓ Customer Zero context-fetch provision complete\n");
