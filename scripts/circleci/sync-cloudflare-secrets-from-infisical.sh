#!/usr/bin/env bash
# Push CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID from Infisical iw-providers
# into CircleCI project env vars (source of truth: Infisical → CircleCI → Wrangler).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INFISICAL_PROJECT_ID="6b21acb7-79c9-48bf-82e7-bf1a4dc9c031"
INFISICAL_ENV="${INFISICAL_ENV:-prod}"
MANIFEST="${ROOT_DIR}/.circleci/deploy-environments.json"

fail() {
  echo "ERROR: $*" >&2
  exit 1
}

if ! command -v infisical >/dev/null 2>&1; then
  fail "infisical CLI not installed (https://infisical.com/docs/cli/overview)"
fi
if ! command -v jq >/dev/null 2>&1; then
  fail "jq is required"
fi

PROJECT_SLUG="$(jq -r '.project_slug // empty' "$MANIFEST")"
[[ -n "$PROJECT_SLUG" ]] || fail "missing project_slug in ${MANIFEST}"

echo "Exporting secrets from Infisical (${INFISICAL_ENV})..."
eval "$(infisical export \
  --projectId="${INFISICAL_PROJECT_ID}" \
  --env="${INFISICAL_ENV}" \
  --format=dotenv 2>/dev/null | rg '^(CLOUDFLARE_API_TOKEN|CLOUDFLARE_ACCOUNT_ID|CIRCLECI_PAT)=')"

export CIRCLE_TOKEN="${CIRCLE_TOKEN:-${CIRCLECI_PAT:-}}"
[[ -n "${CIRCLE_TOKEN:-}" ]] || fail "Set CIRCLE_TOKEN or CIRCLECI_PAT (Infisical prod has CIRCLECI_PAT)"

MISSING=()
[[ -z "${CLOUDFLARE_API_TOKEN:-}" ]] && MISSING+=("CLOUDFLARE_API_TOKEN")
[[ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]] && MISSING+=("CLOUDFLARE_ACCOUNT_ID")
if [[ ${#MISSING[@]} -gt 0 ]]; then
  echo "Empty in Infisical ${INFISICAL_ENV}:" >&2
  printf '  • %s\n' "${MISSING[@]}" >&2
  exit 1
fi

upsert_envvar() {
  local name="$1"
  local value="$2"
  curl -sS -o /dev/null -X DELETE \
    -H "Circle-Token: ${CIRCLE_TOKEN}" \
    "https://circleci.com/api/v2/project/${PROJECT_SLUG}/envvar/${name}" || true
  local http_code
  http_code="$(
    curl -sS -o /tmp/cc_env_create.json -w "%{http_code}" -X POST \
      -H "Circle-Token: ${CIRCLE_TOKEN}" \
      -H "Content-Type: application/json" \
      -d "$(jq -n --arg n "$name" --arg v "$value" '{name: $n, value: $v}')" \
      "https://circleci.com/api/v2/project/${PROJECT_SLUG}/envvar"
  )"
  if [[ "$http_code" != "201" && "$http_code" != "200" ]]; then
    echo "CircleCI envvar ${name} upsert failed (HTTP ${http_code}):" >&2
    jq -r '.message // .' /tmp/cc_env_create.json 2>/dev/null >&2 || cat /tmp/cc_env_create.json >&2
    return 1
  fi
  echo "  ✓ ${name} synced to CircleCI project"
}

echo "Syncing to CircleCI project slug: ${PROJECT_SLUG}"
upsert_envvar "CLOUDFLARE_API_TOKEN" "${CLOUDFLARE_API_TOKEN}"
upsert_envvar "CLOUDFLARE_ACCOUNT_ID" "${CLOUDFLARE_ACCOUNT_ID}"

echo "Verifying Wrangler can reach gateway-test (dry-run)..."
(
  cd "${ROOT_DIR}/services/gateway"
  pnpm exec wrangler deploy --env test --config wrangler.toml --dry-run >/dev/null
)
echo "Wrangler dry-run OK — Infisical token can publish gateway-test."
echo "Next: CircleCI → Trigger Pipeline → deploy_component=gateway, deploy_environment=test, dry_run=true then false."
