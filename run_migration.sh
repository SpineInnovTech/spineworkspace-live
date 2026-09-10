export DATABASE_URL="REMOVED-SECRET"
psql "$DATABASE_URL" -f create_kpi_signal_links.sql > /tmp/migration_output.txt 2>&1
cat /tmp/migration_output.txt
