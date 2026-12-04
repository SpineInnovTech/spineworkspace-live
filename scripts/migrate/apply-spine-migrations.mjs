// Applies sql-migrations/legacy/supabase/*.sql in order against POSTGRES_URL_NON_POOLING.
// Usage: POSTGRES_URL_NON_POOLING=… node scripts/migrate/apply-spine-migrations.mjs
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { Client } = require("pg");

const dir = path.resolve("sql-migrations/legacy/supabase");
const rawUrl = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!rawUrl) {
  console.error("[v0] Missing POSTGRES_URL_NON_POOLING / POSTGRES_URL");
  process.exit(1);
}

// Strip sslmode/ssl params so the explicit ssl config below takes effect
const u = new URL(rawUrl);
u.searchParams.delete("sslmode");
u.searchParams.delete("ssl");

const client = new Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: true } });
await client.connect();

await client.query(`create table if not exists public._spine_migrations (
  name text primary key, applied_at timestamptz not null default now()
)`);

const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
for (const file of files) {
  const { rows } = await client.query("select 1 from public._spine_migrations where name = $1", [
    file,
  ]);
  if (rows.length) {
    console.log(`[v0] skip (applied): ${file}`);
    continue;
  }
  const sql = await readFile(path.join(dir, file), "utf8");
  console.log(`[v0] applying: ${file}`);
  try {
    await client.query("begin");
    await client.query(sql);
    await client.query("insert into public._spine_migrations (name) values ($1)", [file]);
    await client.query("commit");
    console.log(`[v0] applied: ${file}`);
  } catch (err) {
    await client.query("rollback");
    console.error(`[v0] FAILED: ${file}\n`, err.message);
    process.exit(1);
  }
}

await client.end();
console.log("[v0] All migrations applied.");
