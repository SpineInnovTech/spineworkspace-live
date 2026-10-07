#!/usr/bin/env bash
# Create or update the Datadog webhook that posts release-validation events to CircleCI.
# Run locally — prompts for the CircleCI webhook secret (CCIVWH_…); never commit that value.
set -euo pipefail

DD_SITE="${DD_SITE:-datadoghq.com}"
ORG_UUID="${CIRCLECI_ORG_UUID:-56de6307-ac6e-4364-af3e-95d1f0eaab00}"
WEBHOOK_NAME="${DATADOG_WEBHOOK_NAME:-spineworkspace-deploy}"
VALIDATE_URL="https://circleci.com/api/v3/deploy/hooks/${ORG_UUID}/validate"

if [[ -z "${DD_API_KEY:-}" || -z "${DD_APP_KEY:-}" ]]; then
  echo "Set DD_API_KEY and DD_APP_KEY (Infisical → shell, or export manually)." >&2
  echo "Example: infisical export --projectId=... --env=prod --format=dotenv | source /dev/stdin" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "jq is required." >&2
  exit 1
fi

if [[ -z "${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-}" ]]; then
  echo "Set CIRCLECI_VALIDATION_WEBHOOK_SECRET (CCIVWH_… from Org → Deploys → Webhook secrets)." >&2
  echo "Non-interactive agents must pass it via env — never commit or log the value." >&2
  exit 1
fi
CCI_SECRET="${CIRCLECI_VALIDATION_WEBHOOK_SECRET}"

echo "CircleCI validate URL: ${VALIDATE_URL}"
echo "Datadog site: ${DD_SITE}"
echo "Webhook name: ${WEBHOOK_NAME} (monitors use @webhook-${WEBHOOK_NAME})"

body="$(jq -nc \
  --arg name "${WEBHOOK_NAME}" \
  --arg auth "Bearer ${CCI_SECRET}" \
  --arg url "${VALIDATE_URL}" \
  '{
     name: $name,
     url: $url,
     encode_as: "json",
     payload: "{\"provider\":\"datadog\",\"alert_transition\":\"$ALERT_TRANSITION\",\"tags\":\"$TAGS\"}",
     custom_headers: ({Authorization: $auth} | tostring)
   }')"

# GET → PUT if exists, POST if 404
get_response="$(curl -sS -w "\n%{http_code}" \
  "https://api.${DD_SITE}/api/v1/integration/webhooks/configuration/webhooks/${WEBHOOK_NAME}" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}")"
get_code="$(printf '%s' "$get_response" | tail -n1)"

if [[ "$get_code" == "200" ]]; then
  echo "Webhook '${WEBHOOK_NAME}' exists — updating via PUT."
  METHOD="PUT"
  ENDPOINT="https://api.${DD_SITE}/api/v1/integration/webhooks/configuration/webhooks/${WEBHOOK_NAME}"
else
  echo "Webhook '${WEBHOOK_NAME}' not found (GET ${get_code}) — creating via POST."
  METHOD="POST"
  ENDPOINT="https://api.${DD_SITE}/api/v1/integration/webhooks/configuration/webhooks"
fi

response="$(curl -sS -w "\n%{http_code}" -X "${METHOD}" "${ENDPOINT}" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -H "Content-Type: application/json" \
  -d "${body}")"

http_code="$(printf '%s' "$response" | tail -n1)"
payload="$(printf '%s' "$response" | sed '$d')"

unset CCI_SECRET body

if [[ "$http_code" =~ ^2 ]]; then
  echo "Datadog webhook created/updated (HTTP ${http_code})."
  echo "${payload}" | jq 'if .custom_headers then .custom_headers = "[redacted]" else . end' 2>/dev/null \
    || echo "[response redacted — contains webhook auth]"
else
  echo "Datadog API failed (HTTP ${http_code})." >&2
  echo "${payload}" >&2
  exit 1
fi
