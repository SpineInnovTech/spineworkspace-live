#!/usr/bin/env bash
# Verify CircleCI deploy environment integrations match deploy-environments.json.
set -euo pipefail

ORG_SLUG="${CIRCLECI_ORG_SLUG:-circleci/56de6307-ac6e-4364-af3e-95d1f0eaab00}"
PROJECT_SLUG="${CIRCLECI_PROJECT_SLUG:-circleci/56de6307-ac6e-4364-af3e-95d1f0eaab00/21501f76-cc18-4833-8889-07789b496d1f}"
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

if circleci deploy environment list --org "$ORG_SLUG" --json | jq -e '.[] | select(.name == "<nil>")' >/dev/null 2>&1; then
  echo "WARN — org has a stray '<nil>' environment row; delete in Deploys → Environments UI if empty." >&2
fi

echo
echo "=== Deploy components (project) ==="
expected_components="$(jq -r '.components[].name' "$MANIFEST" | sort)"
actual_components="$(circleci deploy component list --project "$PROJECT_SLUG" --json 2>/dev/null | jq -r '.[].name' | grep -v '<nil>' | sort || true)"
echo "Expected: $(echo "$expected_components" | tr '\n' ' ')"
echo "Actual:   $(echo "$actual_components" | tr '\n' ' ' || echo '(none)')"

missing_components="$(comm -23 <(echo "$expected_components") <(echo "$actual_components"))"
if [[ -n "$missing_components" ]]; then
  echo "Missing components (register via release plan or Deploys UI):" >&2
  echo "$missing_components" >&2
  echo "Hint: trigger pipeline with deploy_component=gateway|pages, deploy_environment=dev, dry_run=true" >&2
  exit 1
fi

echo "OK — all manifest components exist for project Spineworkspace."
echo
echo "Project slug: ${PROJECT_SLUG}"
echo "Deploys UI:   https://app.circleci.com/deploys (org: Spine InnovLabs → Spineworkspace)"
echo "Note: gh/SpineInnovLabs/spineworkspace-live is not the CircleCI project slug unless you run 'circleci project link'."
