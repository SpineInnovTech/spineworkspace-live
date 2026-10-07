#!/usr/bin/env bash
# Verifies structural prerequisites for CircleCI Smart Deploys + Datadog validation.
# Does NOT require secrets for structural checks; Datadog webhook GET requires DD keys.
set -euo pipefail

PASS=0; FAIL=0

ok()   { echo "  ✓ $*"; PASS=$((PASS + 1)); }
fail() { echo "  ✗ $*" >&2; FAIL=$((FAIL + 1)); }
hdr()  { echo; echo "=== $* ==="; }

hdr "1. Chunk config"
if [[ -f ".chunk/config.json" ]]; then
  ORG_ID="$(jq -r '.orgId // .orgID // empty' .chunk/config.json 2>/dev/null || true)"
  NS="$(jq -r '.namespace // empty' .chunk/config.json 2>/dev/null || true)"
  if [[ "$ORG_ID" == "56de6307-ac6e-4364-af3e-95d1f0eaab00" ]]; then
    ok ".chunk/config.json orgId correct"
  else
    fail ".chunk/config.json orgId wrong or missing (got: '${ORG_ID}')"
  fi
  if [[ -n "$NS" ]]; then
    ok ".chunk/config.json namespace set: ${NS}"
  else
    fail ".chunk/config.json namespace missing"
  fi
else
  fail ".chunk/config.json not found"
fi

hdr "2. CircleCI cci-agent-setup workflow"
if [[ -f ".circleci/cci-agent-setup.yml" ]]; then
  ok ".circleci/cci-agent-setup.yml exists"
  if grep -q "cci-agent-setup" .circleci/cci-agent-setup.yml 2>/dev/null; then
    ok "cci-agent-setup.yml contains workflow/job name"
  else
    fail "cci-agent-setup.yml missing cci-agent-setup job/workflow name"
  fi
else
  fail ".circleci/cci-agent-setup.yml not found"
fi

hdr "3. config.yml webhook name"
if [[ -f ".circleci/config.yml" ]]; then
  if grep -q "name: spineworkspace-deploy" .circleci/config.yml 2>/dev/null; then
    ok "config.yml webhook name is spineworkspace-deploy"
  else
    fail "config.yml webhook name is NOT spineworkspace-deploy"
  fi
else
  fail ".circleci/config.yml not found"
fi

hdr "4. Datadog webhook GET (requires DD_API_KEY + DD_APP_KEY)"
DD_SITE="${DD_SITE:-datadoghq.com}"
WEBHOOK_NAME="spineworkspace-deploy"
if [[ -z "${DD_API_KEY:-}" || -z "${DD_APP_KEY:-}" ]]; then
  echo "  SKIP: DD_API_KEY/DD_APP_KEY not set — cannot verify Datadog webhook exists"
else
  get_code="$(curl -sS -o /dev/null -w "%{http_code}" \
    "https://api.${DD_SITE}/api/v1/integration/webhooks/configuration/webhooks/${WEBHOOK_NAME}" \
    -H "DD-API-KEY: ${DD_API_KEY}" \
    -H "DD-APPLICATION-KEY: ${DD_APP_KEY}")"
  if [[ "$get_code" == "200" ]]; then
    ok "Datadog webhook '${WEBHOOK_NAME}' exists (HTTP 200)"
  else
    fail "Datadog webhook '${WEBHOOK_NAME}' GET returned HTTP ${get_code}"
  fi
fi

hdr "5. CircleCI validate route (POST probe, no auth)"
VALIDATE_URL="https://circleci.com/api/v3/deploy/hooks/56de6307-ac6e-4364-af3e-95d1f0eaab00/validate"
post_code="$(curl -sS -o /dev/null -w "%{http_code}" -X POST "${VALIDATE_URL}" \
  -H "Content-Type: application/json" \
  -d '{"provider":"datadog","alert_transition":"triggered","tags":"env:dev,component_name:services,signal_name:spineworkspace-deploy"}')"
if [[ "$post_code" == "401" ]]; then
  ok "CircleCI validate POST returns 401 (route alive, unauthorized as expected)"
elif [[ "$post_code" =~ ^2 ]]; then
  ok "CircleCI validate POST returns ${post_code} (unexpected success — check auth)"
else
  fail "CircleCI validate POST returned ${post_code} (expected 401, got route error)"
fi

echo
echo "Results: ${PASS} passed, ${FAIL} failed"
[[ $FAIL -eq 0 ]]
