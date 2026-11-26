import { neon } from '@neondatabase/serverless';

const migrationUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const mainUrl = process.env.MAIN_DATABASE_URL_UNPOOLED;
if (!migrationUrl || !mainUrl) {
  throw new Error('Set DATABASE_URL_UNPOOLED (migration branch) and MAIN_DATABASE_URL_UNPOOLED (main branch)');
}

const migrationSql = neon(migrationUrl);
const mainSql = neon(mainUrl);

async function run() {
  console.log('=== QUERY 2: Schema location of spine_entities (migration branch br-empty-dream-aw2o2h90) ===');
  const q2 = await migrationSql`SELECT table_schema, table_name FROM information_schema.tables WHERE table_name = 'spine_entities' ORDER BY table_schema, table_name`;
  console.table(q2);

  console.log('\n=== QUERY 3: Pre-089 parent (main branch br-shiny-cake-aw351ziq) has the new tables? ===');
  const q3 = await mainSql`SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema = 'spine' AND table_name IN ('kpi_records', 'signal_records', 'kpi_signal_links', 'work_records', 'decision_records', 'commitment_records', 'continuity_runs', 'promotion_queue') ORDER BY table_name`;
  console.table(q3);

  console.log('\n=== QUERY 4: Transaction-state check on migration branch ===');
  const q4 = await migrationSql`
    SELECT n.nspname AS schema_name, c.relname AS relation_name, c.relkind AS relation_kind 
    FROM pg_class c 
    JOIN pg_namespace n ON n.oid = c.relnamespace 
    WHERE n.nspname = 'spine' 
    AND (c.relname ILIKE '%kpi%' OR c.relname ILIKE '%signal%' OR c.relname ILIKE '%work%' OR c.relname ILIKE '%decision%' OR c.relname ILIKE '%commitment%' OR c.relname ILIKE '%continuity%' OR c.relname ILIKE '%promotion%') 
    ORDER BY c.relname`;
  console.table(q4);

  console.log('\n=== QUERY 5: Constraint validation check (migration branch) ===');
  const q5 = await migrationSql`
    SELECT n.nspname AS schema_name, c.relname AS table_name, con.conname AS constraint_name, con.contype AS constraint_type, con.convalidated AS validated 
    FROM pg_constraint con 
    JOIN pg_class c ON c.oid = con.conrelid 
    JOIN pg_namespace n ON n.oid = con.connamespace 
    WHERE n.nspname = 'spine' 
    AND c.relname IN ('kpi_records', 'signal_records', 'kpi_signal_links', 'work_records', 'decision_records', 'commitment_records', 'continuity_runs', 'promotion_queue') 
    ORDER BY c.relname, con.conname`;
  console.table(q5);
}

run().catch(e => { console.error(e); process.exit(1); });
