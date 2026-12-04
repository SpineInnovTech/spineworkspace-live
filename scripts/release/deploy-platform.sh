#!/usr/bin/env bash
# Deploys the validated SpineWorkspace core Worker profile to Cloudflare.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

ENVIRONMENT="test"
CANONICAL_PROFILE="customer-zero"
SERVICE="core"
DRY_RUN=false
CONFIRM_PRODUCTION=false
ALLOW_WRANGLER_WARNINGS=false

usage() {
  cat <<'EOF'
Usage: scripts/release/deploy-platform.sh [options]

Options:
  --environment <customer-zero|external>  Target deployment profile (default: customer-zero)
                                          Aliases: test -> customer-zero, prod -> external
  --service <core|name>                   Core release profile or one core service (default: core)
  --dry-run                               Build and validate with Wrangler without publishing
  --confirm-production                    Required for a non-dry production deployment
  --allow-wrangler-warnings               Publish despite Wrangler configuration warnings
  --help                                  Show this help

The 3 Canonical Platform Profiles:
  1. dev           - Local sandbox / development (`pnpm dev` / `wrangler dev`)
  2. customer-zero - SpineWorkspace internal dogfooding (test environment)
  3. external      - Production multi-tenant enterprise surface (prod environment)

Local development is run with `pnpm dev` or `wrangler dev`; it is not a
remote deployment target. Production deployments also require a Cloudflare
API token and CI, or ALLOW_LOCAL_PROD_DEPLOY=true with explicit approval.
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
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    --confirm-production)
      CONFIRM_PRODUCTION=true
      shift
      ;;
    --allow-wrangler-warnings)
      ALLOW_WRANGLER_WARNINGS=true
      shift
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
  test|customer-zero|customer_zero|cz)
    ENVIRONMENT="test"
    CANONICAL_PROFILE="customer-zero"
    ;;
  prod|production|external|external-users|external_users)
    ENVIRONMENT="prod"
    CANONICAL_PROFILE="external"
    ;;
  dev|development|local)
    echo "Local development is run with 'pnpm dev' or 'wrangler dev'; it is not a remote deploy target." >&2
    exit 2
    ;;
  *)
    echo "Deployments target customer-zero (test) or external (prod)." >&2
    exit 2
    ;;
esac

if [[ "$ENVIRONMENT" == "prod" && "$DRY_RUN" != true ]]; then
  if [[ "$CONFIRM_PRODUCTION" != true ]]; then
    echo "External production deployment requires --confirm-production." >&2
    exit 2
  fi

  if [[ -z "${CLOUDFLARE_API_TOKEN:-}" && "${ALLOW_LOCAL_PROD_DEPLOY:-false}" != "true" ]]; then
    echo "External production deployment requires CLOUDFLARE_API_TOKEN." >&2
    exit 1
  fi

  if [[ "${CI:-false}" != "true" && "${GITHUB_ACTIONS:-false}" != "true" && "${ALLOW_LOCAL_PROD_DEPLOY:-false}" != "true" ]]; then
    echo "Local external production deployment is blocked. Use CI or set ALLOW_LOCAL_PROD_DEPLOY=true after explicit approval." >&2
    exit 1
  fi
fi

if [[ "$SERVICE" == "gateway" ]]; then
  guard_output="$(node "$ROOT_DIR/scripts/gateway/deployment-guard.mjs" --environment "$ENVIRONMENT" --root "$ROOT_DIR")"
  printf '%s\n' "$guard_output"
  if printf '%s\n' "$guard_output" | grep -qx 'SKIP DEPLOY'; then
    echo "Gateway deployment skipped. The deployed Gateway version, bindings, and routes stay in place."
    exit 0
  fi
fi

"$ROOT_DIR/scripts/release/validate-platform-deployment.sh" \
  --environment "$ENVIRONMENT" \
  --service "$SERVICE"

CORE_SERVICES=(
  pipeline
  connector
  mcp-connector
  connector-sync
  knowledge
  continuity
  intelligence
  iw-agent-runtime
  hermes
  workflow
  mcp-pool
)

if [[ "$SERVICE" == "gateway" ]]; then
  TARGET_SERVICES=(gateway)
elif [[ "$SERVICE" == "core" ]]; then
  TARGET_SERVICES=("${CORE_SERVICES[@]}")
  echo "Core release does not deploy the Gateway. Promote it only with --service gateway."
else
  TARGET_SERVICES=("$SERVICE")
fi

service_config() {
  local svc="$1"
  local resolved
  resolved="$(node -e '
    const fs = require("node:fs");
    const m = JSON.parse(fs.readFileSync("config/deployments/deployment-ownership.json", "utf8"));
    const u = (m.units || []).find((e) => e.id === process.argv[1]);
    if (u && u.config) process.stdout.write(u.config);
  ' "$svc" 2>/dev/null)"
  if [[ -n "$resolved" && -f "$resolved" ]]; then printf '%s' "$resolved"; else printf 'services/%s/wrangler.toml' "$svc"; fi
}

WRANGLER_LOG_DIR="$(mktemp -d "${TMPDIR:-/tmp}/spineworkspace-wrangler.XXXXXX")"
trap 'rm -rf "$WRANGLER_LOG_DIR"' EXIT

run_dry_run() {
  local service="$1"
  local config; config="$(service_config "$service")"
  local output_file="$WRANGLER_LOG_DIR/${service}-dry-run.log"

  if ! WRANGLER_LOG_PATH="$WRANGLER_LOG_DIR" pnpm exec wrangler deploy -c "$config" --env "$ENVIRONMENT" --keep-vars --dry-run >"$output_file" 2>&1; then
    cat "$output_file"
    return 1
  fi

  cat "$output_file"
  if grep -q 'WARNING' "$output_file"; then
    return 2
  fi
}

echo
echo "Preflighting SpineWorkspace ${CANONICAL_PROFILE} (${ENVIRONMENT}) release surface"
warning_count=0
for service in "${TARGET_SERVICES[@]}"; do
  echo "DRY   ${service}"
  if run_dry_run "$service"; then
    :
  else
    status=$?
    if [[ "$status" -eq 2 ]]; then
      warning_count=$((warning_count + 1))
      continue
    fi
    echo "Wrangler preflight failed for ${service}; no Worker was published." >&2
    exit "$status"
  fi
done

echo
if [[ "$DRY_RUN" == true ]]; then
  if [[ "$warning_count" -gt 0 ]]; then
    echo "Dry run completed with ${warning_count} configuration warning set(s); no Worker was published."
  else
    echo "Dry run completed without Wrangler configuration warnings; no Worker was published."
  fi
  exit 0
fi

if [[ "$warning_count" -gt 0 && "$ALLOW_WRANGLER_WARNINGS" != true ]]; then
  echo "Deployment blocked: Wrangler reported configuration warnings for ${warning_count} Worker(s)." >&2
  echo "Fix the environment bindings, or use --allow-wrangler-warnings only with explicit operational approval." >&2
  exit 1
fi

if [[ "$warning_count" -gt 0 ]]; then
  echo "Warning override accepted; publishing despite ${warning_count} Wrangler configuration warning set(s)." >&2
fi

echo "Deploying SpineWorkspace ${CANONICAL_PROFILE} (${ENVIRONMENT}) release surface"
for service in "${TARGET_SERVICES[@]}"; do
  config="$(service_config "$service")"
  echo "DEPLOY ${service}"
  WRANGLER_LOG_PATH="$WRANGLER_LOG_DIR" pnpm exec wrangler deploy -c "$config" --env "$ENVIRONMENT" --keep-vars
done

if [[ "$SERVICE" == "gateway" ]]; then
  source_sha="$(git rev-parse HEAD 2>/dev/null || true)"
  artifact_id="gateway-${source_sha:0:12}"
  if [[ -z "$source_sha" ]]; then
    artifact_id="gateway-local"
  fi
  node "$ROOT_DIR/scripts/gateway/deployment-guard.mjs" \
    --write-record \
    --environment "$ENVIRONMENT" \
    --root "$ROOT_DIR" \
    --sha "$source_sha" \
    --artifact "$artifact_id"
fi

# Post-deploy contract gate: the MCP Pool is an internal control plane with no
# public health route, so its correctness is "are the required service bindings
# actually attached?" — the configuration that silently drifted before, leaving
# a healthy-but-empty Pool (total: 0). Verify it whenever the Pool was deployed.
for service in "${TARGET_SERVICES[@]}"; do
  if [[ "$service" == "mcp-pool" ]]; then
    echo
    echo "VERIFY mcp-pool bindings (${ENVIRONMENT})"
    "$ROOT_DIR/scripts/smoke/verify-mcp-pool.sh" "$ENVIRONMENT"
    break
  fi
done

echo
echo "Deployment completed. Run pnpm run release:verify against the target Gateway."
