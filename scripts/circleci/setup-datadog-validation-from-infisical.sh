#!/usr/bin/env bash
# Pull Datadog + CircleCI secrets from Infisical and configure the spineworkspace-deploy webhook.
# Infisical project: iw-providers (6b21acb7-79c9-48bf-82e7-bf1a4dc9c031), env: prod
# Never prints secret values — key names and result status only.
set -euo pipefail

INFISICAL_PROJECT="${INFISICAL_PROJECT_ID:-6b21acb7-79c9-48bf-82e7-bf1a4dc9c031}"
INFISICAL_ENV="${INFISICAL_ENV:-prod}"

if ! command -v infisical >/dev/null 2>&1; then
  echo "ERROR: infisical CLI not found." >&2
  echo "  Install: https://infisical.com/docs/cli/overview" >&2
  echo "  Or export DD_API_KEY, DD_APP_KEY, CIRCLECI_VALIDATION_WEBHOOK_SECRET manually." >&2
  exit 1
fi

echo "Loading secrets from Infisical project ${INFISICAL_PROJECT} (env: ${INFISICAL_ENV})..."
echo "(Values are never echoed — key names and presence only)"

# Export secrets into current shell (values never printed)
eval "$(infisical export \
  --projectId="${INFISICAL_PROJECT}" \
  --env="${INFISICAL_ENV}" \
  --format=dotenv-export 2>/dev/null)"

# Normalize: accept both DATADOG_* and DD_* key names
export DD_API_KEY="${DD_API_KEY:-${DATADOG_API_KEY:-}}"
export DD_APP_KEY="${DD_APP_KEY:-${DATADOG_APP_KEY:-}}"

# Validate all required secrets are non-empty
missing=()
[[ -n "${DD_API_KEY:-}" ]]  || missing+=("DATADOG_API_KEY or DD_API_KEY")
[[ -n "${DD_APP_KEY:-}" ]]  || missing+=("DATADOG_APP_KEY or DD_APP_KEY")
[[ -n "${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-}" ]] || missing+=("CIRCLECI_VALIDATION_WEBHOOK_SECRET")

if [[ ${#missing[@]} -gt 0 ]]; then
  echo "ERROR: The following secrets are empty or missing in Infisical (iw-providers / ${INFISICAL_ENV}):" >&2
  for k in "${missing[@]}"; do
    echo "  • ${k}" >&2
  done
  echo "" >&2
  echo "To fix:" >&2
  echo "  1. Open Infisical UI → project iw-providers → env prod" >&2
  echo "  2. Set each missing secret (key names listed above; values from Datadog + CircleCI)" >&2
  echo "  3. For CIRCLECI_VALIDATION_WEBHOOK_SECRET: copy the CCIVWH_… token from" >&2
  echo "     CircleCI → Org Settings → Deploys → Webhook secrets" >&2
  exit 1
fi

echo "All required secrets verified as non-empty (names only)."

# Force canonical webhook name — must not be circleci-validation
export DATADOG_WEBHOOK_NAME="spineworkspace-deploy"

echo "Configuring Datadog webhook '${DATADOG_WEBHOOK_NAME}'..."
bash "$(dirname "$0")/setup-datadog-validation-webhook.sh"
