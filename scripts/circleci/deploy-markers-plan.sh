#!/usr/bin/env bash
set -euo pipefail
# shellcheck source=scripts/circleci/deploy-marker-env.sh
source "$(dirname "$0")/deploy-marker-env.sh"

rm -f /tmp/cc_release_planned

if ! cc_will_publish; then
  echo "Smart Deployments plan skipped (dry-run, dev-only path, or non-publish surface)."
  exit 0
fi

if [ "${COMPONENT}" = gateway ] && [ "${ENVIRONMENT}" != "dev" ]; then
  guard_out="$(node scripts/gateway/deployment-guard.mjs --environment "${ENVIRONMENT}" 2>/dev/null || true)"
  if printf '%s\n' "$guard_out" | grep -qx "SKIP DEPLOY"; then
    echo "Gateway hash unchanged — no publish; skipping deploy plan."
    exit 0
  fi
fi

target="$(cc_marker_target_version)"
circleci run release plan "${PLAN_NAME}" \
  --environment-name="${ENVIRONMENT}" \
  --namespace="${DEPLOY_NAMESPACE}" \
  --component-name="${COMPONENT}" \
  --target-version="${target}"

touch /tmp/cc_release_planned
