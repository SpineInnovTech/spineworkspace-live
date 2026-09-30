#!/bin/bash
cd /Users/nirmal/Github/spineworkspace-live
npx neon@latest branch create --project-id long-lake-80169625 --name idempotency-test-089-092 --parent br-shiny-cake-aw351ziq -o json 2>&1 | tee /tmp/neon-output.txt
echo "EXIT: $?"
