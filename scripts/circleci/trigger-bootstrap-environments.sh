#!/usr/bin/env bash
# Register dev/test/prod in CircleCI Deploys via release plan (no publish).
set -euo pipefail

SLUG="${CIRCLECI_PROJECT_SLUG:-circleci/56de6307-ac6e-4364-af3e-95d1f0eaab00/21501f76-cc18-4833-8889-07789b496d1f}"
DEF="${CIRCLECI_BUILD_PIPELINE_ID:-53487ce1-abce-421e-bfe0-80f61b022996}"
BRANCH="${1:-main}"

echo "Triggering bootstrap-environments on ${BRANCH}…"
circleci api "api/v2/project/${SLUG}/pipeline/run" -d "$(python3 -c "import json; print(json.dumps({'definition_id':'${DEF}','config':{'branch':'${BRANCH}'},'checkout':{'branch':'${BRANCH}'},'parameters':{'deploy_component':'bootstrap'}}))")"
echo "Verify when the run succeeds: scripts/circleci/verify-deploy-environments.sh"
