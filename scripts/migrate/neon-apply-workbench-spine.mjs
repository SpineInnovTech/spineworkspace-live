#!/usr/bin/env node
/**
 * Applies the canonical Neon Spine v1 migration and optional Customer Zero seed.
 *
 * Usage:
 *   DATABASE_URL='postgresql://…/Spine?sslmode=require' \
 *     node scripts/migrate/neon-apply-workbench-spine.mjs --seed
 *
 * No credentials are stored by this script. It only reads DATABASE_URL at runtime.
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import pg from "pg";

const { Client } = pg;
const root = resolve(new URL("../..", import.meta.url).pathname);
const migrationId = "081_neon_workbench_spine_v1";
const shouldSeed = process.argv.includes("--seed");
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required. It must point to the Neon Spine database.");
  process.exit(1);
}

const migrationPath = resolve(root, "sql-migrations/081_neon_workbench_spine_v1.sql");
const seedPath = resolve(root, "sql-migrations/081_neon_workbench_spine_v1_seed.sql");

async function main() {
  const [migration, seed] = await Promise.all([
    readFile(migrationPath, "utf8"),
    shouldSeed ? readFile(seedPath, "utf8") : Promise.resolve(null),
  ]);
  const client = new Client({ connectionString: databaseUrl });

  try {
    await client.connect();
    await client.query("BEGIN");
    await client.query(migration);
    await client.query(`
      CREATE TABLE IF NOT EXISTS platform.schema_migrations (
        id TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await client.query(
      "INSERT INTO platform.schema_migrations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING",
      [migrationId]
    );
    if (seed) await client.query(seed);
    await client.query("COMMIT");

    const { rows } = await client.query(`
      SELECT
        (SELECT count(*)::int FROM spine.current_entities WHERE tenant_id = 'iw-customer-zero') AS entities,
        (SELECT count(*)::int FROM spine.activities WHERE tenant_id = 'iw-customer-zero') AS activities,
        (SELECT count(*)::int FROM knowledge.documents WHERE tenant_id = 'iw-customer-zero') AS documents,
        (SELECT count(*)::int FROM continuity.memories WHERE tenant_id = 'iw-customer-zero') AS memories,
        (SELECT count(*)::int FROM knowledge.embedding_jobs WHERE tenant_id = 'iw-customer-zero') AS embedding_jobs
    `);
    console.log(
      JSON.stringify({ migration: migrationId, seeded: shouldSeed, counts: rows[0] }, null, 2)
    );
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Neon Spine migration failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
