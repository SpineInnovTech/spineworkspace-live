#!/usr/bin/env bash
# Verify Datadog ↔ CircleCI release-validation integration for spineworkspace-deploy.
# Checks: secret presence, Datadog webhook existence, CircleCI validate endpoint, chunk config.
# Exit 0 = all checks passed; exit 1 = one or more failed.
# Never prints secret values — names and lengths only.
set -uo pipefail

DD_SITE="${DD_SITE:-datadoghq.com}"
ORG_UUID="${CIRCLECI_ORG_UUID:-56de6307-ac6e-4364-af3e-95d1f0eaab00}"
WEBHOOK_NAME="${DATADOG_WEBHOOK_NAME:-spineworkspace-deploy}"
VALIDATE_URL="https://circleci.com/api/v3/deploy/hooks/${ORG_UUID}/validate"

PASS=0
FAIL=0

ok()   { echo "  ✓ $*"; ((PASS++)) || true; }
fail() { echo "  ✗ $*" >&2; ((FAIL++)) || true; }
skip() { echo "  - SKIP: $*"; }

echo "=== verify-chunk-circleci-datadog (webhook: ${WEBHOOK_NAME}) ==="
echo "    validate URL: ${VALIDATE_URL}"
echo

# ── 1. Secret presence ────────────────────────────────────────────────────────
echo "--- Secret presence (names only; never echoing values) ---"

_dd_api="${DD_API_KEY:-${DATADOG_API_KEY:-}}"
_dd_app="${DD_APP_KEY:-${DATADOG_APP_KEY:-}}"
_cci_secret="${CIRCLECI_VALIDATION_WEBHOOK_SECRET:-}"

if [[ -n "$_dd_api" ]]; then
  ok "DD_API_KEY / DATADOG_API_KEY set (length ${#_dd_api})"
else
  fail "DD_API_KEY / DATADOG_API_KEY missing — set in Infisical iw-providers/prod"
fi

if [[ -n "$_dd_app" ]]; then
  ok "DD_APP_KEY / DATADOG_APP_KEY set (length ${#_dd_app})"
else
  fail "DD_APP_KEY / DATADOG_APP_KEY missing — set in Infisical iw-providers/prod"
fi

if [[ -n "$_cci_secret" ]]; then
  ok "CIRCLECI_VALIDATION_WEBHOOK_SECRET set (length ${#_cci_secret})"
else
  fail "CIRCLECI_VALIDATION_WEBHOOK_SECRET missing — copy CCIVWH_… from CircleCI Org → Deploys → Webhook secrets → Infisical iw-providers/prod"
fi

# ── 2. Datadog webhook existence ──────────────────────────────────────────────
echo
echo "--- Datadog webhook existence ---"

if [[ -z "$_dd_api" || -z "$_dd_app" ]]; then
  skip "Datadog keys not set — populate DATADOG_API_KEY + DATADOG_APP_KEY in Infisical"
else
  dd_resp="$(curl -sS -w "\n%{http_code}" \
    "https://api.${DD_SITE}/api/v1/integration/webhooks/configuration/webhooks/${WEBHOOK_NAME}" \
    -H "DD-API-KEY: ${_dd_api}" \
    -H "DD-APPLICATION-KEY: ${_dd_app}" 2>&1)"
  dd_code="$(printf '%s' "$dd_resp" | tail -n1)"
  dd_body="$(printf '%s' "$dd_resp" | sed '$d')"

  case "$dd_code" in
    200)
      ok "Datadog webhook '${WEBHOOK_NAME}' exists (HTTP 200)"
      wh_url="$(printf '%s' "$dd_body" | jq -r '.url // empty' 2>/dev/null || true)"
      [[ -n "$wh_url" ]] && echo "    → URL: ${wh_url}"
      ;;
    404)
      fail "Datadog webhook '${WEBHOOK_NAME}' not found (HTTP 404) — run setup-datadog-validation-from-infisical.sh"
      ;;
    *)
      fail "Datadog API error (HTTP ${dd_code}): ${dd_body}"
      ;;
  esac
fi

# ── 3. CircleCI validate endpoint ─────────────────────────────────────────────
echo
echo "--- CircleCI validate endpoint (POST test) ---"

if [[ -z "$_cci_secret" ]]; then
  skip "CIRCLECI_VALIDATION_WEBHOOK_SECRET not set — fill in Infisical then re-run"
else
  sample_payload='{"provider":"datadog","alert_transition":"Triggered","tags":"env:dev,component_name:services,signal_name:spineworkspace-deploy"}'
  cci_resp="$(curl -sS -w "\n%{http_code}" -X POST "${VALIDATE_URL}" \
    -H "Authorization: Bearer ${_cci_secret}" \
    -H "Content-Type: application/json" \
    -d "${sample_payload}" 2>&1)"
  cci_code="$(printf '%s' "$cci_resp" | tail -n1)"
  cci_body="$(printf '%s' "$cci_resp" | sed '$d')"

  if [[ "$cci_code" == "404" && "$cci_body" == *"Route Not Found"* ]]; then
    fail "POST → validate returned 'Route Not Found' — secret may be invalid or Smart Deploys not enabled for org"
  else
    ok "POST → validate returned HTTP ${cci_code} (not 'Route Not Found')"
    echo "    Response: ${cci_body}"
  fi
fi

# ── 4. Chunk / local config ───────────────────────────────────────────────────
echo
echo "--- Chunk / local config ---"

if [[ -f .chunk/config.json ]]; then
  chunk_org="$(jq -r '.orgId // empty' .chunk/config.json 2>/dev/null || true)"
  if [[ "$chunk_org" == "$ORG_UUID" ]]; then
    ok ".chunk/config.json present with correct orgId"
  else
    fail ".chunk/config.json orgId mismatch (got: '${chunk_org}', want: '${ORG_UUID}')"
  fi
else
  fail ".chunk/config.json missing"
fi

if [[ -f .circleci/cci-agent-setup.yml ]]; then
  ok ".circleci/cci-agent-setup.yml present"
else
  fail ".circleci/cci-agent-setup.yml missing"
fi

# ── 5. Config.yml webhook name ────────────────────────────────────────────────
echo
echo "--- CircleCI config.yml webhook name ---"
if grep -q "name: ${WEBHOOK_NAME}" .circleci/config.yml 2>/dev/null; then
  ok ".circleci/config.yml release-smart-validation uses webhook '${WEBHOOK_NAME}'"
else
  fail ".circleci/config.yml does not reference webhook '${WEBHOOK_NAME}' — check release-smart-validation job"
fi

# ── Summary ───────────────────────────────────────────────────────────────────
echo
echo "=== Result: ${PASS} passed, ${FAIL} failed ==="

if [[ "$FAIL" -gt 0 ]]; then
  echo
  echo "Blockers requiring UI action:"
  [[ -n "$_dd_api" ]] || echo "  • Infisical UI (iw-providers / prod): set DATADOG_API_KEY"
  [[ -n "$_dd_app" ]] || echo "  • Infisical UI (iw-providers / prod): set DATADOG_APP_KEY"
  [[ -n "$_cci_secret" ]] || echo "  • CircleCI UI (Org → Deploys → Webhook secrets): copy CCIVWH_… token, then set CIRCLECI_VALIDATION_WEBHOOK_SECRET in Infisical"
  echo
  echo "After secrets are populated run:"
  echo "  bash scripts/circleci/setup-datadog-validation-from-infisical.sh"
  echo "  node --test scripts/circleci/datadog-webhook-payload.test.mjs"
  echo "  bash scripts/circleci/verify-chunk-circleci-datadog.sh"
  exit 1
fi

exit 0
