#!/bin/bash
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
chmod +x run_migrations.sh
bash run_migrations.sh > /tmp/migration_output.txt 2>&1
echo "EXIT_CODE=$?"
