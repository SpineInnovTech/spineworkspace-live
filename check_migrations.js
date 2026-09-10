const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function run() {
  await client.connect();

  console.log('=== 089: canonical_fields on spine_entities ===');
  const r1 = await client.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'spine_entities' 
      AND column_name IN ('canonical_fields', 'field_resolutions', 'mapping_version_id', 'mapping_version_hash') 
    ORDER BY column_name;
  `);
  console.log('  column_name           | data_type');
  console.log('  ----------------------|----------');
  r1.rows.forEach(r => console.log(`  ${r.column_name.padEnd(22)} | ${r.data_type}`));
  if (r1.rows.length === 0) console.log('  (no matching columns found)');

  console.log('\n=== 090: KPI tables ===');
  const r2 = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'spine' 
      AND table_name IN ('kpi_records', 'signal_records', 'kpi_signal_links') 
    ORDER BY table_name;
  `);
  r2.rows.forEach(r => console.log(`  ${r.table_name}`));
  if (r2.rows.length === 0) console.log('  (no matching tables found)');

  console.log('\n=== 091: Work tables ===');
  const r3 = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'spine' 
      AND table_name IN ('work_records', 'decision_records', 'commitment_records', 'continuity_runs') 
    ORDER BY table_name;
  `);
  r3.rows.forEach(r => console.log(`  ${r.table_name}`));
  if (r3.rows.length === 0) console.log('  (no matching tables found)');

  console.log('\n=== 092: Promotion queue ===');
  const r4 = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'spine' 
      AND table_name = 'promotion_queue';
  `);
  r4.rows.forEach(r => console.log(`  ${r.table_name}`));
  if (r4.rows.length === 0) console.log('  (no matching tables found)');

  await client.end();
}

run().catch(err => { console.error(err); process.exit(1); });
