#!/usr/bin/env bash
# Export Descope identity vars from the configured operator vault (platform YAML + vault-get).
# Does not use legacy Descope lines in .envrc.local when vault token is set.
#
#   set -a && source .envrc.local && set +a   # vault token only
#   eval "$(bash scripts/uat/load-descope-from-vault.sh)"
#
# Optional: SPINE_ENV=test (default). DESCOPE_ALLOW_LOCAL_SECRETS=1 to prefer shell exports.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if [[ -z "${INFISICAL_TOKEN:-}" ]]; then
  echo "echo 'ERROR: vault token required (INFISICAL_TOKEN) — see config/base.yaml vault.infisical' >&2" >&2
  exit 1
fi

export SPINE_ENV="${SPINE_ENV:-test}"
PAYLOAD="$(pnpm exec tsx scripts/uat/export-descope-vault-env.ts 2>/dev/null)" || {
  echo "echo 'ERROR: failed to load Descope vars from vault' >&2" >&2
  exit 1
}
PROJECT="$(node -e "const o=JSON.parse(process.argv[1]); if(!o.ok) process.exit(1); process.stdout.write(o.projectId)" "$PAYLOAD")"
KEY="$(node -e "const o=JSON.parse(process.argv[1]); if(!o.ok) process.exit(1); process.stdout.write(o.managementKey)" "$PAYLOAD")"

printf 'export DESCOPE_PROJECT_ID=%q\n' "$PROJECT"
printf 'export DESCOPE_MANAGEMENT_KEY=%q\n' "$KEY"
printf 'unset DESCOPE_MANAGEMENT_KEY_TEST\n'
