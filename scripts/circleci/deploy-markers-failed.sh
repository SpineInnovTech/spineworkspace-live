#!/usr/bin/env bash
set -euo pipefail
# shellcheck source=scripts/circleci/deploy-marker-env.sh
source "$(dirname "$0")/deploy-marker-env.sh"

if [ ! -f /tmp/cc_release_planned ]; then
  exit 0
fi

circleci run release update "${PLAN_NAME}" --status=FAILED
