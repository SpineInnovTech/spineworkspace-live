#!/bin/bash
export DATABASE_URL="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:?set DATABASE_URL_UNPOOLED or DATABASE_URL}}"
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

for f in sql-migrations/*.sql; do
  echo "=== Applying: $f ==="
  psql "$DATABASE_URL" -f "$f" 2>&1 | tail -5
  echo ""
done
