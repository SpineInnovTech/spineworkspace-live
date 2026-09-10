#!/bin/bash
export DATABASE_URL="postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"
cd /Users/nirmal/Github/integratewise-live

for f in sql-migrations/*.sql; do
  echo "=== Applying: $f ==="
  psql "$DATABASE_URL" -f "$f" 2>&1 | tail -5
  echo ""
done
