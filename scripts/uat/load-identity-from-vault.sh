#!/usr/bin/env bash
# Export identity provider vars from platform config + operator vault (see config.yaml infra_tool_wiring.identity).
#
#   set -a && source .envrc.local && set +a
#   eval "$(bash scripts/uat/load-identity-from-vault.sh)"
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if [[ -z "${INFISICAL_TOKEN:-}" ]]; then
  echo "echo 'ERROR: vault token required (INFISICAL_TOKEN)' >&2" >&2
  exit 1
fi

export SPINE_ENV="${SPINE_ENV:-test}"
PAYLOAD="$(pnpm exec tsx scripts/uat/export-identity-vault-env.ts 2>/dev/null)" || {
  echo "echo 'ERROR: failed to load identity vars from vault' >&2" >&2
  exit 1
}
PROJECT="$(node -e "const o=JSON.parse(process.argv[1]); if(!o.ok) process.exit(1); process.stdout.write(o.projectId)" "$PAYLOAD")"
KEY="$(node -e "const o=JSON.parse(process.argv[1]); if(!o.ok) process.exit(1); process.stdout.write(o.managementKey)" "$PAYLOAD")"

printf 'export AUTH_PROVIDER_PROJECT_ID=%q\n' "$PROJECT"
printf 'export AUTH_PROVIDER_MANAGEMENT_KEY=%q\n' "$KEY"
printf 'export DESCOPE_PROJECT_ID=%q\n' "$PROJECT"
printf 'export DESCOPE_MANAGEMENT_KEY=%q\n' "$KEY"
