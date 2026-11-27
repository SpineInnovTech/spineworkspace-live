#!/bin/bash
# Idempotency Test for Migrations 089-092
# 
# This script:
# 1. Creates a disposable branch from main (pre-089 baseline)
# 2. Applies migrations 089-092 once
# 3. Captures schema snapshot
# 4. Applies migrations 089-092 again
# 5. Captures another schema snapshot
# 6. Compares the two snapshots
# 7. Cleans up the disposable branch
#
# Usage: bash scripts/migrate/idempotency-test-089-092.sh

set -e

PROJECT_ID="long-lake-80169625"
PARENT_BRANCH="br-shiny-cake-aw351ziq"
TEST_BRANCH_NAME="idempotency-test-089-092"

echo "=== Step 1: Create disposable branch ==="
npx neon@latest branch create \
  --project-id "$PROJECT_ID" \
  --name "$TEST_BRANCH_NAME" \
  --parent "$PARENT_BRANCH" \
  -o json 2>&1

echo ""
echo "=== Step 2: Get connection string ==="
echo "Please set DATABASE_URL to the new branch's connection string."
echo "Run: npx neon@latest connection-string --project-id $PROJECT_ID --branch $TEST_BRANCH_NAME"
echo ""
read -p "Press Enter after setting DATABASE_URL..."

echo "=== Step 3: Snapshot before migrations ==="
pg_dump "$DATABASE_URL" \
  --schema=spine \
  --schema-only \
  --no-owner \
  --no-privileges \
  > /tmp/spine-before-idempotency.sql 2>&1
echo "Snapshot saved to /tmp/spine-before-idempotency.sql"

echo ""
echo "=== Step 4: Apply migrations 089-092 (first run) ==="
for f in \
  sql-migrations/089_spine_canonical_fields_column.sql \
  sql-migrations/090_spine_kpi_signal_first_class.sql \
  sql-migrations/091_spine_work_continuity_run.sql \
  sql-migrations/092_spine_promotion_queue.sql \
  sql-migrations/legacy/adhoc/create_kpi_signal_links.sql
do
  echo "Applying: $f"
  psql "$DATABASE_URL" -f "$f" 2>&1 | tail -3
done

echo ""
echo "=== Step 5: Snapshot after first run ==="
pg_dump "$DATABASE_URL" \
  --schema=spine \
  --schema-only \
  --no-owner \
  --no-privileges \
  > /tmp/spine-after-first.sql 2>&1
echo "Snapshot saved to /tmp/spine-after-first.sql"

echo ""
echo "=== Step 6: Apply migrations 089-092 (second run) ==="
for f in \
  sql-migrations/089_spine_canonical_fields_column.sql \
  sql-migrations/090_spine_kpi_signal_first_class.sql \
  sql-migrations/091_spine_work_continuity_run.sql \
  sql-migrations/092_spine_promotion_queue.sql \
  sql-migrations/legacy/adhoc/create_kpi_signal_links.sql
do
  echo "Applying: $f"
  psql "$DATABASE_URL" -f "$f" 2>&1 | tail -3
done

echo ""
echo "=== Step 7: Snapshot after second run ==="
pg_dump "$DATABASE_URL" \
  --schema=spine \
  --schema-only \
  --no-owner \
  --no-privileges \
  > /tmp/spine-after-second.sql 2>&1
echo "Snapshot saved to /tmp/spine-after-second.sql"

echo ""
echo "=== Step 8: Compare snapshots ==="
echo "Comparing /tmp/spine-after-first.sql and /tmp/spine-after-second.sql..."
if diff -u /tmp/spine-after-first.sql /tmp/spine-after-second.sql; then
  echo "✅ IDEMPOTENCY TEST PASSED: No schema diff after second run"
else
  echo "❌ IDEMPOTENCY TEST FAILED: Schema diff detected"
fi

echo ""
echo "=== Step 9: Verify all tables exist ==="
psql "$DATABASE_URL" -c "
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'spine' 
  AND table_name IN (
    'kpi_records', 'signal_records', 'kpi_signal_links',
    'work_records', 'decision_records', 'commitment_records',
    'continuity_runs', 'promotion_queue'
  )
ORDER BY table_name;
"

echo ""
echo "=== Step 10: Clean up ==="
echo "To delete the test branch, run:"
echo "  npx neon@latest branch delete --project-id $PROJECT_ID --branch $TEST_BRANCH_NAME"
