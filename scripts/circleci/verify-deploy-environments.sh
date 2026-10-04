#!/usr/bin/env bash
# Verify CircleCI deploy environment integrations match deploy-environments.json.
set -euo pipefail

ORG_SLUG="${CIRCLECI_ORG_SLUG:-circleci/56de6307-ac6e-4364-af3e-95d1f0eaab00}"
MANIFEST="${1:-.circleci/deploy-environments.json}"

if ! command -v jq >/dev/null 2>&1; then
  echo "jq is required." >&2
  exit 1
fi

expected="$(jq -r '.environments[].name' "$MANIFEST" | sort)"
actual="$(circleci deploy environment list --org "$ORG_SLUG" --json | jq -r '.[].name' | grep -v '<nil>' | sort || true)"

echo "Expected: $(echo "$expected" | tr '\n' ' ')"
echo "Actual:   $(echo "$actual" | tr '\n' ' ' || echo '(none)')"

missing="$(comm -23 <(echo "$expected") <(echo "$actual"))"
if [[ -n "$missing" ]]; then
  echo "Missing environment integrations:" >&2
  echo "$missing" >&2
  exit 1
fi

echo "OK — all manifest environments exist in CircleCI."
