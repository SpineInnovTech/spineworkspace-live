#!/bin/bash
export DATABASE_URL="REMOVED-SECRET"
cd /Users/nirmal/Github/integratewise-live

for f in sql-migrations/*.sql; do
  echo "=== Applying: $f ==="
  psql "$DATABASE_URL" -f "$f" 2>&1 | tail -5
  echo ""
done
