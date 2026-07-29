#!/usr/bin/env bash
# Validates the Cloudflare Worker release profile against Platform Lock v1.0.
# It is intentionally configuration-only: it never calls the Cloudflare API.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

ENVIRONMENT="test"
SERVICE="core"

usage() {
  cat <<'EOF'
Usage: scripts/release/validate-platform-deployment.sh [options]

Options:
  --environment <dev|test|prod>  Deployment surface to validate (default: test)
  --service <core|name>          Core release profile or one core service (default: core)
  --help                         Show this help

The core profile is ordered by binding dependency so that the Gateway is
deployed last: pipeline, connector, mcp-connector, connector-sync, knowledge,
continuity, intelligence, workflow, provider-management-mcp,
integration-management-mcp, spine, mcp-pool, iw-agent-runtime,
webhook-ingress, gateway.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --)
      shift
      ;;
    --environment)
      ENVIRONMENT="${2:-}"
      shift 2
      ;;
    --service)
      SERVICE="${2:-}"
      shift 2
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

case "$ENVIRONMENT" in
  dev|test|prod) ;;
  *)
    echo "Environment must be one of: dev, test, prod." >&2
    exit 2
    ;;
esac

# This is the current deployable platform profile. It deliberately contains
# only Workers with explicit test and prod configurations; a Worker without
# those surfaces must be completed before it is added here.
# Must stay identical to CORE_SERVICES in deploy-platform.sh.
CORE_SERVICES=(
  pipeline
  connector
  mcp-connector
  connector-sync
  knowledge
  continuity
  intelligence
  workflow
  provider-management-mcp
  integration-management-mcp
  spine
  mcp-pool
  twin-orchestrator
  iw-agent-runtime
  webhook-ingress
  gateway
)

contains_core_service() {
  local candidate="$1"
  local service
  for service in "${CORE_SERVICES[@]}"; do
    [[ "$service" == "$candidate" ]] && return 0
  done
  return 1
}

if [[ "$SERVICE" == "all" ]]; then
  echo '"all" is intentionally not a release target. Use "core" or one named core service.' >&2
  exit 2
fi

if [[ "$SERVICE" == "core" ]]; then
  TARGET_SERVICES=("${CORE_SERVICES[@]}")
elif contains_core_service "$SERVICE"; then
  TARGET_SERVICES=("$SERVICE")
else
  echo "Unknown core release service: $SERVICE" >&2
  printf 'Allowed services: core, %s\n' "${CORE_SERVICES[*]}" >&2
  exit 2
fi

environment_worker_name() {
  local config="$1"
  local environment="$2"

  if [[ "$environment" == "dev" ]]; then
    awk '
      /^\[/ { exit }
      $1 == "name" { gsub(/"/, "", $3); print $3; exit }
    ' "$config"
    return
  fi

  awk -v header="[env.${environment}]" '
    $0 == header { in_section = 1; next }
    in_section && /^\[/ { exit }
    in_section && $1 == "name" { gsub(/"/, "", $3); print $3; exit }
  ' "$config"
}

failed=0
echo "Validating IntegrateWise ${ENVIRONMENT} release surface"
echo

for service in "${TARGET_SERVICES[@]}"; do
  config="services/${service}/wrangler.toml"

  if [[ ! -f "$config" ]]; then
    echo "FAIL  ${service}: missing ${config}"
    failed=1
    continue
  fi

  if ! rg -q '^main\s*=\s*"' "$config"; then
    echo "FAIL  ${service}: missing Worker entry point"
    failed=1
    continue
  fi

  name="$(environment_worker_name "$config" "$ENVIRONMENT")"
  if [[ -z "$name" ]]; then
    if [[ "$ENVIRONMENT" == "dev" ]]; then
      echo "FAIL  ${service}: missing top-level development Worker name"
    else
      echo "FAIL  ${service}: missing [env.${ENVIRONMENT}] Worker name"
    fi
    failed=1
    continue
  fi

  if [[ "$ENVIRONMENT" == "test" && "$name" != *-test ]]; then
    echo "FAIL  ${service}: test Worker must end in -test (found ${name})"
    failed=1
    continue
  fi

  if [[ "$ENVIRONMENT" == "prod" && "$name" != *-prod ]]; then
    echo "FAIL  ${service}: prod Worker must end in -prod (found ${name})"
    failed=1
    continue
  fi

  echo "OK    ${service} -> ${name}"
done

# The MCP Connector isolation is an explicit Platform Lock invariant, so it
# remains checked even for a single-service validation of another Worker.
MCP_CONFIG="services/mcp-connector/wrangler.toml"
if [[ -f "$MCP_CONFIG" ]]; then
  test_name="$(environment_worker_name "$MCP_CONFIG" test)"
  prod_name="$(environment_worker_name "$MCP_CONFIG" prod)"
  if [[ "$test_name" != "mcp-connector-test" || "$prod_name" != "mcp-connector-prod" ]]; then
    echo "FAIL  mcp-connector isolation: expected mcp-connector-test and mcp-connector-prod"
    failed=1
  else
    echo "OK    mcp-connector isolation"
  fi
else
  echo "FAIL  mcp-connector: missing ${MCP_CONFIG}"
  failed=1
fi

if [[ "$failed" -ne 0 ]]; then
  echo
  echo "Release surface validation failed. Do not deploy this target." >&2
  exit 1
fi

echo
echo "Release surface validation passed."
