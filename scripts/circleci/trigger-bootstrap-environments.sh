#!/usr/bin/env bash
# Fire dry-run release pipelines so CircleCI creates dev/test/prod via release plan.
# Requires: circleci CLI authenticated (Write), project linked (.circleci/info.yml).
set -euo pipefail

SLUG="${CIRCLECI_PROJECT_SLUG:-circleci/56de6307-ac6e-4364-af3e-95d1f0eaab00/21501f76-cc18-4833-8889-07789b496d1f}"
DEF="${CIRCLECI_BUILD_PIPELINE_ID:-53487ce1-abce-421e-bfe0-80f61b022996}"
BRANCH="${1:-main}"

run_one() {
  local env="$1"
  local service="$2"
  echo "Triggering services/${service} @ ${env} (dry_run)…"
  circleci api "api/v2/project/${SLUG}/pipeline/run" -d "$(python3 -c "import json; print(json.dumps({'definition_id':'${DEF}','config':{'branch':'${BRANCH}'},'checkout':{'branch':'${BRANCH}'},'parameters':{'deploy_component':'services','deploy_environment':'${env}','dry_run':True,'deploy_service':'${service}','test_release_evidence':''}}))")"
}

# dev remote services: intelligence or pipeline only (see release_guards)
run_one dev intelligence
run_one test core
run_one prod core

echo "Done. Verify: scripts/circleci/verify-deploy-environments.sh"
