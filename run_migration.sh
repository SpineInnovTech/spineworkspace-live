export DATABASE_URL="postgresql://neondb_owner:npg_kmhP1ytjYD7C@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"
psql "$DATABASE_URL" -f create_kpi_signal_links.sql > /tmp/migration_output.txt 2>&1
cat /tmp/migration_output.txt
