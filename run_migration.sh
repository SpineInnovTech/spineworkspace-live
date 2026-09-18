export DATABASE_URL="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:?set DATABASE_URL_UNPOOLED or DATABASE_URL}}"
psql "$DATABASE_URL" -f create_kpi_signal_links.sql > /tmp/migration_output.txt 2>&1
cat /tmp/migration_output.txt
