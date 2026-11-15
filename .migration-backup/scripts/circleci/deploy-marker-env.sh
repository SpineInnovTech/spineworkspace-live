#!/usr/bin/env bash
# Shared Smart Deployments marker identity (CircleCI release plan/update).
# Sourced by plan/running helpers and publish-surface.sh.
set -euo pipefail

: "${PLAN_NAME:=spineworkspace-release}"
: "${DEPLOY_NAMESPACE:=spineworkspace}"

cc_will_publish() {
  local component="${COMPONENT:?}"
  local environment="${ENVIRONMENT:?}"
  local dry="${DRY_RUN:-true}"

  case "$component" in
    services)
      if [ "$environment" = "dev" ]; then
        return 0
      fi
      [ "$dry" != "true" ]
      ;;
    gateway)
      [ "$environment" != "dev" ] && [ "$dry" != "true" ]
      ;;
    pages)
      [ "$dry" != "true" ]
      ;;
    *)
      return 1
      ;;
  esac
}

cc_marker_target_version() {
  if [ -n "${TARGET_VERSION:-}" ]; then
    printf '%s' "$TARGET_VERSION"
  else
    printf '%s' "${CIRCLE_SHA1:?CIRCLE_SHA1 required}"
  fi
}

cc_marker_component() {
  if [ "${COMPONENT:?}" = pages ]; then
    printf '%s' "${PAGES_TARGET:?PAGES_TARGET required}"
  else
    printf '%s' "$COMPONENT"
  fi
}
