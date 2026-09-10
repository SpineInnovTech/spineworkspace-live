#!/bin/bash

MIGRATION_CONN="postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"
MAIN_CONN="postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-aged-tooth-awmhna1n.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"

echo "=== QUERY 2: Schema location of spine_entities (migration branch br-empty-dream-aw2o2h90) ==="
psql "$MIGRATION_CONN" -c "SELECT table_schema, table_name FROM information_schema.tables WHERE table_name = 'spine_entities' ORDER BY table_schema, table_name;" 2>&1

echo ""
echo "=== QUERY 3: Pre-089 parent (main branch br-shiny-cake-aw351ziq) has the new tables? ==="
psql "$MAIN_CONN" -c "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema = 'spine' AND table_name IN ('kpi_records', 'signal_records', 'kpi_signal_links', 'work_records', 'decision_records', 'commitment_records', 'continuity_runs', 'promotion_queue') ORDER BY table_name;" 2>&1

echo ""
echo "=== QUERY 4: Transaction-state check on migration branch ==="
psql "$MIGRATION_CONN" -c "SELECT n.nspname AS schema_name, c.relname AS relation_name, c.relkind AS relation_kind FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'spine' AND (c.relname ILIKE '%kpi%' OR c.relname ILIKE '%signal%' OR c.relname ILIKE '%work%' OR c.relname ILIKE '%decision%' OR c.relname ILIKE '%commitment%' OR c.relname ILIKE '%continuity%' OR c.relname ILIKE '%promotion%') ORDER BY c.relname;" 2>&1

echo ""
echo "=== QUERY 5: Constraint validation check (migration branch) ==="
psql "$MIGRATION_CONN" -c "SELECT n.nspname AS schema_name, c.relname AS table_name, con.conname AS constraint_name, con.contype AS constraint_type, con.convalidated AS validated FROM pg_constraint con JOIN pg_class c ON c.oid = con.conrelid JOIN pg_namespace n ON n.oid = con.connamespace WHERE n.nspname = 'spine' AND c.relname IN ('kpi_records', 'signal_records', 'kpi_signal_links', 'work_records', 'decision_records', 'commitment_records', 'continuity_runs', 'promotion_queue') ORDER BY c.relname, con.conname;" 2>&1
