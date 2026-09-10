#!/bin/bash
# Run migrations 089-092 against Neon migration branch
export DATABASE_URL="postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"

echo "=== Applying migration 089 ==="
psql "$DATABASE_URL" -f sql-migrations/089_spine_canonical_fields_column.sql 2>&1

echo "=== Applying migration 090 ==="
psql "$DATABASE_URL" -f sql-migrations/090_spine_kpi_signal_first_class.sql 2>&1

echo "=== Applying migration 091 ==="
psql "$DATABASE_URL" -f sql-migrations/091_spine_work_continuity_run.sql 2>&1

echo "=== Applying migration 092 ==="
psql "$DATABASE_URL" -f sql-migrations/092_spine_promotion_queue.sql 2>&1

echo "=== Verifying tables ==="
psql "$DATABASE_URL" -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'spine' ORDER BY table_name;" 2>&1
