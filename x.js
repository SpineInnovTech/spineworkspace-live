const { Client } = require("pg");
const c = new Client({
  connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
});
async function run() {
  await c.connect();
  console.log("=== 089: canonical_fields on spine_entities ===");
  let r = await c.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name='spine_entities' AND column_name IN ('canonical_fields','field_resolutions','mapping_version_id','mapping_version_hash') ORDER BY column_name"
  );
  console.table(r.rows);
  if (r.rows.length === 0) console.log("  (no matching columns found)");
  console.log("\n=== 090: KPI tables ===");
  r = await c.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='spine' AND table_name IN ('kpi_records','signal_records','kpi_signal_links') ORDER BY table_name"
  );
  console.table(r.rows);
  if (r.rows.length === 0) console.log("  (no matching tables found)");
  console.log("\n=== 091: Work tables ===");
  r = await c.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='spine' AND table_name IN ('work_records','decision_records','commitment_records','continuity_runs') ORDER BY table_name"
  );
  console.table(r.rows);
  if (r.rows.length === 0) console.log("  (no matching tables found)");
  console.log("\n=== 092: Promotion queue ===");
  r = await c.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='spine' AND table_name='promotion_queue'"
  );
  console.table(r.rows);
  if (r.rows.length === 0) console.log("  (no matching tables found)");
  await c.end();
}
run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
