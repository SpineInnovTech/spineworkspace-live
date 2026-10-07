#!/usr/bin/env bash
# Pulls Datadog + CircleCI secrets from Infisical iw-providers/prod, then runs
# setup-datadog-validation-webhook.sh to create/update the spineworkspace-deploy webhook.
set -euo pipefail

INFISICAL_PROJECT_ID="6b21acb7-79c9-48bf-82e7-bf1a4dc9c031"
INFISICAL_ENV="prod"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v infisical >/dev/null 2>&1; then
  echo "infisical CLI not installed. Install from https://infisical.com/docs/cli/overview" >&2
  exit 1
fi

echo "Exporting secrets from Infisical project ${INFISICAL_PROJECT_ID} env ${INFISICAL_ENV}..."
eval "$(infisical export \
  --projectId="${INFISICAL_PROJECT_ID}" \
  --env="${INFISICAL_ENV}" \
  --format=dotenv 2>/dev/null)"

# Support both naming conventions (export so child setup script inherits them)
export DD_API_KEY="${DD_API_KEY:-${DATADOG_API_KEY:-}}"
export DD_APP_KEY="${DD_APP_KEY:-${DATADOG_APP_KEY:-}}"
export CIRCLECI_VALIDATION_WEBHOOK_SECRET="${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-}"

MISSING=()
[[ -z "${DD_API_KEY:-}"                           ]] && MISSING+=("DATADOG_API_KEY / DD_API_KEY")
[[ -z "${DD_APP_KEY:-}"                           ]] && MISSING+=("DATADOG_APP_KEY / DD_APP_KEY")
[[ -z "${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-}"   ]] && MISSING+=("CIRCLECI_VALIDATION_WEBHOOK_SECRET")

if [[ ${#MISSING[@]} -gt 0 ]]; then
  echo "The following secrets are EMPTY in Infisical ${INFISICAL_ENV}:" >&2
  for m in "${MISSING[@]}"; do
    echo "  • ${m}" >&2
  done
  echo "" >&2
  echo "Action required:" >&2
  echo "  1. Go to Infisical UI → project iw-providers → env prod" >&2
  echo "  2. Fill in the empty secret(s) listed above" >&2
  echo "  3. For CIRCLECI_VALIDATION_WEBHOOK_SECRET: copy CCIVWH_… from" >&2
  echo "     CircleCI → Org Settings → Deploys → Webhook secrets" >&2
  echo "  4. Re-run this script" >&2
  exit 1
fi

echo "All required secrets populated. Running webhook setup..."
bash "${SCRIPT_DIR}/setup-datadog-validation-webhook.sh"
