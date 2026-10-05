#!/usr/bin/env bash
# Load Datadog + CircleCI validation secrets from Infisical and configure the webhook.
set -euo pipefail

PROJECT_ID="${INFISICAL_PROJECT_ID:-6b21acb7-79c9-48bf-82e7-bf1a4dc9c031}"
ENV="${INFISICAL_ENV:-prod}"

if ! command -v infisical >/dev/null 2>&1; then
  echo "infisical CLI required." >&2
  exit 1
fi

load() {
  infisical secrets get "$1" --projectId="$PROJECT_ID" --env="$ENV" --plain 2>/dev/null || true
}

export DD_API_KEY="${DD_API_KEY:-$(load DD_API_KEY)}"
export DD_APP_KEY="${DD_APP_KEY:-$(load DD_APP_KEY)}"
export DD_API_KEY="${DD_API_KEY:-$(load DATADOG_API_KEY)}"
export DD_APP_KEY="${DD_APP_KEY:-$(load DATADOG_APP_KEY)}"
export CIRCLECI_VALIDATION_WEBHOOK_SECRET="${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-$(load CIRCLECI_VALIDATION_WEBHOOK_SECRET)}"

missing=()
[[ -n "${DD_API_KEY:-}" ]] || missing+=(DD_API_KEY)
[[ -n "${DD_APP_KEY:-}" ]] || missing+=(DD_APP_KEY)
[[ -n "${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-}" ]] || missing+=(CIRCLECI_VALIDATION_WEBHOOK_SECRET)

if ((${#missing[@]})); then
  echo "Missing Infisical secrets in ${ENV} (iw-providers): ${missing[*]}" >&2
  echo "Mint CIRCLECI_VALIDATION_WEBHOOK_SECRET in CircleCI Org → Deploys → Webhook secrets, then:" >&2
  echo "  infisical secrets set CIRCLECI_VALIDATION_WEBHOOK_SECRET --projectId=${PROJECT_ID} --env=${ENV}" >&2
  exit 1
fi

exec "$(dirname "$0")/setup-datadog-validation-webhook.sh"
