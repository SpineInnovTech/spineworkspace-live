#!/usr/bin/env bash
# Read-only check: Infisical Cloudflare credentials can wrangler dry-run gateway test.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INFISICAL_PROJECT_ID="6b21acb7-79c9-48bf-82e7-bf1a4dc9c031"
INFISICAL_ENV="${INFISICAL_ENV:-prod}"

if ! command -v infisical >/dev/null 2>&1; then
  echo "ERROR: infisical CLI not installed" >&2
  exit 1
fi

eval "$(infisical export \
  --projectId="${INFISICAL_PROJECT_ID}" \
  --env="${INFISICAL_ENV}" \
  --format=dotenv 2>/dev/null | rg '^(CLOUDFLARE_API_TOKEN|CLOUDFLARE_ACCOUNT_ID)=')"

ok=true
for key in CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID; do
  if [[ -n "${!key:-}" ]]; then
    echo "  ✓ ${key} present in Infisical (${INFISICAL_ENV})"
  else
    echo "  ✗ ${key} missing in Infisical (${INFISICAL_ENV})"
    ok=false
  fi
done
[[ "$ok" == true ]] || exit 1

echo "Running wrangler deploy --dry-run (gateway, test)..."
(
  cd "${ROOT_DIR}/services/gateway"
  pnpm exec wrangler deploy --env test --config wrangler.toml --dry-run
)
echo "PASS: Cloudflare deploy auth is valid for gateway-test."
