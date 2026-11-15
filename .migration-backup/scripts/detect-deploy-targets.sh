#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────────────
# detect-deploy-targets.sh
#
# Determines which Cloudflare Workers need deployment based on changed
# files between HEAD~1 and HEAD.
#
# Uses the v3.6 consolidated worker architecture dependency map so that
# changing a sub-service (e.g. normalizer) also deploys its parent
# consolidated worker (pipeline).
#
# Shared package changes (packages/**) and lockfile changes trigger worker
# deploys except the Gateway. The Gateway is a long-lived trust boundary:
# it is selected only when its own source, bundled services, direct packages,
# or gateway migrations change.
#
# Output: JSON array of service directory names, e.g. ["pipeline"]
# Compatible with bash 3.2+ (macOS) — no associative arrays.
# ────────────────────────────────────────────────────────────────────────
set -eo pipefail

# All deployable workers (have their own wrangler.toml). Gateway is omitted
# from the shared-package blast radius and added only by touches_gateway.
ALL_WORKERS="pipeline connector loader connector-sync intelligence knowledge workflow tenants admin billing webhook-ingress mcp-connector iw-agent-runtime hermes twin-orchestrator projection session-logs folder-watcher mcp-pool"

# ── Consolidated worker dependency map ──────────────────────────────────
# Returns the parent consolidated worker for a sub-service, or empty.
#
# v3.6 Architecture:
#   gateway     bundles: admin, billing, tenants (via relative imports)
#               Gateway itself is not auto-selected from unrelated package edits.
#   pipeline    bundles: normalizer, spine-v2
#   connector   bundles: mcp-connector, store; Loader is a separate worker
#   intelligence bundles: think, act, govern, agents
get_parent() {
  case "$1" in
    # Bundled into the Gateway worker, but Gateway publication is decided by
    # touches_gateway so a non-gateway release cannot inherit it by accident.
    admin|billing|tenants)    echo "" ;;
    normalizer|spine-v2)      echo "pipeline" ;;
    store)                    echo "connector" ;;
    mcp-connector)            echo "connector" ;;
    think|act|govern|agents)  echo "intelligence" ;;
    *)                        echo "" ;;
  esac
}

# Check if a service is directly deployable (has wrangler.toml).
# Gateway is deployable only through the gateway promotion path.
is_deployable() {
  case "$1" in
    gateway) return 1 ;;
    *)
      if [ -f "services/$1/wrangler.toml" ]; then
        return 0
      fi
      return 1
      ;;
  esac
}

touches_gateway() {
  case "$1" in
    services/gateway/*|services/admin/*|services/billing/*|services/tenants/*)
      return 0 ;;
    packages/adk/*|packages/capability/*|packages/connector-contracts/*|packages/connector-utils/*|packages/connectors/*|packages/context-contracts/*|packages/contracts/*|packages/projection-engine/*|packages/sdk/*|packages/types/*|packages/workbench-config/*)
      return 0 ;;
    sql-migrations/d1/031_managed_connection_intents.sql|sql-migrations/d1/033_personal_hubspot_company_grants.sql)
      return 0 ;;
    sql-migrations/*[Gg]ateway*)
      return 0 ;;
    *)
      return 1 ;;
  esac
}

# ── Get changed files ───────────────────────────────────────────────────
RANGE="${1:-}"
if [ -n "$RANGE" ]; then
  CHANGED=$(git diff --name-only "$RANGE" 2>/dev/null || echo "")
else
  CHANGED=$(git diff --name-only HEAD~1 HEAD 2>/dev/null || git diff --name-only HEAD 2>/dev/null || echo "")
fi

if [ -z "$CHANGED" ]; then
  echo '[]'
  exit 0
fi

# ── Detect what changed ─────────────────────────────────────────────────
DEPLOY_LIST=""
PACKAGES_CHANGED=false
INCLUDE_GATEWAY=false

append_service() {
  local svc="$1"
  [ -z "$svc" ] && return 0
  case " $DEPLOY_LIST " in
    *" $svc "*) ;;
    *) DEPLOY_LIST="$DEPLOY_LIST $svc" ;;
  esac
}

while IFS= read -r file; do
  [ -z "$file" ] && continue
  case "$file" in
    packages/*|pnpm-lock.yaml)
      PACKAGES_CHANGED=true
      ;;
    apps/web/*)
      append_service "web"
      ;;
    apps/marketing/*)
      append_service "marketing"
      ;;
  esac
  if touches_gateway "$file"; then
    INCLUDE_GATEWAY=true
  fi
done <<< "$CHANGED"

if [ "$PACKAGES_CHANGED" = "true" ]; then
  # Shared packages or the lockfile changed → deploy non-gateway workers and web.
  # Lockfile changes alone must not select the Gateway.
  for svc in $ALL_WORKERS; do
    append_service "$svc"
  done
  append_service "web"
else
  while IFS= read -r file; do
    [ -z "$file" ] && continue
    case "$file" in
      apps/web/*)
        append_service "web"
        ;;
      apps/marketing/*)
        append_service "marketing"
        ;;
      services/*)
        svc=$(echo "$file" | cut -d/ -f2)
        if is_deployable "$svc"; then
          append_service "$svc"
        fi
        parent=$(get_parent "$svc")
        append_service "$parent"
        ;;
    esac
  done <<< "$CHANGED"
fi

if [ "$INCLUDE_GATEWAY" = "true" ]; then
  append_service "gateway"
fi

# ── Output as JSON array ────────────────────────────────────────────────
# Trim whitespace
DEPLOY_LIST=$(echo "$DEPLOY_LIST" | xargs)

if [ -z "$DEPLOY_LIST" ]; then
  echo '[]'
else
  # Build JSON array without jq (portable)
  JSON="["
  FIRST=true
  for svc in $DEPLOY_LIST; do
    if [ "$FIRST" = "true" ]; then
      FIRST=false
    else
      JSON="$JSON,"
    fi
    JSON="$JSON\"$svc\""
  done
  JSON="$JSON]"
  echo "$JSON"
fi
