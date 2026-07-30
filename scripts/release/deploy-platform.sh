#!/usr/bin/env bash
# Deploys the validated IntegrateWise core Worker profile to Cloudflare.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

ENVIRONMENT="test"
SERVICE="core"
DRY_RUN=false
CONFIRM_PRODUCTION=false
ALLOW_WRANGLER_WARNINGS=false
ALLOW_SHARED_BINDINGS=false

usage() {
  cat <<'EOF'
Usage: scripts/release/deploy-platform.sh [options]

Options:
  --environment <test|prod>  Target deployment surface (default: test)
  --service <core|name>      Core release profile or one core service (default: core)
  --dry-run                  Build and validate with Wrangler without publishing
  --confirm-production       Required for a non-dry production deployment
  --allow-wrangler-warnings  Publish despite Wrangler configuration warnings
  --allow-shared-bindings    Publish despite test/prod binding-isolation failures
  --help                     Show this help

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
    --allow-shared-bindings)
      ALLOW_SHARED_BINDINGS=true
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
  test|prod) ;;
  *)
    echo "Deployments target only test or prod. Use local development for dev." >&2
    exit 2
    ;;
esac

if [[ "$ENVIRONMENT" == "prod" && "$DRY_RUN" != true ]]; then
  if [[ "$CONFIRM_PRODUCTION" != true ]]; then
    echo "Production deployment requires --confirm-production." >&2
    exit 2
  fi

  if [[ -z "${CLOUDFLARE_API_TOKEN:-}" ]]; then
    echo "Production deployment requires CLOUDFLARE_API_TOKEN." >&2
    exit 1
  fi

  if [[ "${CI:-false}" != "true" && "${GITHUB_ACTIONS:-false}" != "true" && "${ALLOW_LOCAL_PROD_DEPLOY:-false}" != "true" ]]; then
    echo "Local production deployment is blocked. Use CI or set ALLOW_LOCAL_PROD_DEPLOY=true after explicit approval." >&2
    exit 1
  fi
fi

"$ROOT_DIR/scripts/release/validate-platform-deployment.sh" \
  --environment "$ENVIRONMENT" \
  --service "$SERVICE"

# Binding isolation is a release gate, not an advisory report. The validator
# checks that each core Worker's config is well-formed; it does NOT check that
# env.test and env.prod point at different resources. Wrangler binds by ID, so a
# config can read as isolated (`-test` / `-prod` names) while both environments
# share one D1 database, KV namespace, R2 bucket, Vectorize index or queue —
# test traffic then reads and writes production state. CLAUDE.md forbids this.
#
# A dry run publishes nothing, so it reports without blocking.
if ! isolation_report="$(node "$ROOT_DIR/scripts/check-binding-isolation.mjs" 2>&1)"; then
  printf '%s\n' "$isolation_report" >&2
  if [[ "$DRY_RUN" == true ]]; then
    echo "Binding isolation failed; continuing because --dry-run publishes nothing." >&2
  elif [[ "$ALLOW_SHARED_BINDINGS" == true ]]; then
    echo "Binding isolation override accepted; publishing despite shared test/prod resources." >&2
  else
    echo "Deployment blocked: core-lane Workers share resources between test and prod." >&2
    echo "Provision isolated resources, or use --allow-shared-bindings only with explicit operational approval." >&2
    exit 1
  fi
else
  printf '%s\n' "$isolation_report"
fi

# Canonical core release order. Gateway is ALWAYS last.
#
# Only services with both [env.test] and [env.prod] belong here: the lane runs
# test-first, so a service without env.test would break the test release.
#
# Order encodes binding dependencies — a service must be deployed BEFORE any
# service that binds it, or the dependent deploy fails on a dangling reference:
#   provider-management-mcp, integration-management-mcp -> bound by mcp-pool
#   spine                                              -> bound by mcp-pool, gateway
#   mcp-pool                                           -> bound by gateway
#   gateway (last)                                     -> binds everything
#
# A named [env.X] must ALSO redeclare every binding: Wrangler does not inherit
# top-level bindings into a named environment. Naming the environment is not
# enough — a Worker whose env.test omits its ai/services/durable_objects blocks
# deploys and then fails at runtime. Verify binding PARITY, not just the name.
#
# Held back for exactly that reason (env.test/env.prod omit bindings the
# top level declares):
#   iw-agent-runtime    missing ai, durable_objects (TwinAgent, TenantBrain), services
#   webhook-ingress     missing services
#   twin-orchestrator   missing kv_namespaces; also shares one D1 and one
#                       Vectorize index across test and prod
#
# Also pending: task-management (empty D1 id, shared ops-dlq), hermes (env
# blocks carry no bindings), tenants/admin/billing/store/loader (no env.test or
# env.prod), agent-registry, signals, marketplace-installation, telemetry,
# schema-ai.
#
# Known debt inside the lane: mcp-connector shares the MCP_IDEMPOTENCY KV id
# across test and prod. integration-management-mcp holds connector/sync/webhook/
# schema state with NO persistence binding — durable storage is required before
# its production mutations can be trusted.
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
  gateway
)

if [[ "$SERVICE" == "core" ]]; then
  TARGET_SERVICES=("${CORE_SERVICES[@]}")
else
  TARGET_SERVICES=("$SERVICE")
fi

WRANGLER_LOG_DIR="$(mktemp -d "${TMPDIR:-/tmp}/integratewise-wrangler.XXXXXX")"
trap 'rm -rf "$WRANGLER_LOG_DIR"' EXIT

run_dry_run() {
  local service="$1"
  local config="services/${service}/wrangler.toml"
  local output_file="$WRANGLER_LOG_DIR/${service}-dry-run.log"

  if ! WRANGLER_LOG_PATH="$WRANGLER_LOG_DIR" pnpm exec wrangler deploy -c "$config" --env "$ENVIRONMENT" --keep-vars --dry-run >"$output_file" 2>&1; then
    cat "$output_file"
    return 1
  fi

  cat "$output_file"
  if rg -q 'WARNING' "$output_file"; then
    return 2
  fi
}

echo
echo "Preflighting IntegrateWise ${ENVIRONMENT} release surface"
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

echo "Deploying IntegrateWise ${ENVIRONMENT} release surface"
for service in "${TARGET_SERVICES[@]}"; do
  config="services/${service}/wrangler.toml"
  echo "DEPLOY ${service}"
  WRANGLER_LOG_PATH="$WRANGLER_LOG_DIR" pnpm exec wrangler deploy -c "$config" --env "$ENVIRONMENT" --keep-vars
done

echo
echo "Deployment completed. Run pnpm run release:verify against the target Gateway."
