#!/bin/bash
set -e
export DATABASE_URL="postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"

echo "=== 089: canonical_fields on spine_entities ==="
psql "$DATABASE_URL" -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'spine_entities' AND column_name IN ('canonical_fields', 'field_resolutions', 'mapping_version_id', 'mapping_version_hash') ORDER BY column_name;"

echo "=== 090: KPI tables ==="
psql "$DATABASE_URL" -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'spine' AND table_name IN ('kpi_records', 'signal_records', 'kpi_signal_links') ORDER BY table_name;"

echo "=== 091: Work tables ==="
psql "$DATABASE_URL" -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'spine' AND table_name IN ('work_records', 'decision_records', 'commitment_records', 'continuity_runs') ORDER BY table_name;"

echo "=== 092: Promotion queue ==="
psql "$DATABASE_URL" -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'spine' AND table_name = 'promotion_queue';"
