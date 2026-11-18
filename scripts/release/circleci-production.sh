#!/usr/bin/env bash
# Shared manual CI build/production executor. No webhook/push calls this script.
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"
# shellcheck disable=SC1091
source "$ROOT_DIR/scripts/release/push-release-tag.sh"
export WRANGLER_SEND_METRICS=false

MODE="${RELEASE_MODE:?RELEASE_MODE required}"
REPORT_DIR="${CIRCLE_RELEASE_REPORT_DIR:-/tmp/spine-production-release}"
mkdir -p "$REPORT_DIR"

fail() { echo "RELEASE BLOCKED: $*" >&2; exit 1; }

if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
  node scripts/release/github-production.mjs guard "$(git rev-parse HEAD)"
  RELEASE_BRANCH="${GITHUB_REF_NAME}"
  RELEASE_WORKFLOW_ID="gh-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}"
else
  RELEASE_BRANCH="${CIRCLE_BRANCH:-}"
  RELEASE_WORKFLOW_ID="${CIRCLE_WORKFLOW_ID:-}"
fi
[[ "$RELEASE_BRANCH" == main ]] || fail "Production requires protected main branch"
[[ "${CI:-}" == true ]] || fail "Production execution requires CI"
[[ -n "${CLOUDFLARE_API_TOKEN:-}" ]] || fail "Missing restricted production Cloudflare authorization"
[[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]] || fail "Missing production Cloudflare account ID"
[[ "${CLOUDFLARE_ACCOUNT_ID}" == "3b815e3cd31a7ce892c2c65ea8873387" ]] || fail "Unexpected Cloudflare target account"

config_for() {
  case "$1" in
    web|marketing|platform) echo "apps/$1/wrangler.jsonc" ;;
    mcp-gateway) echo "apps/mcp-servers/wrangler.toml" ;;
    *) echo "services/$1/wrangler.toml" ;;
  esac
}

verify_live() {
  if [[ "$1" == gateway ]]; then
    curl --fail --silent --show-error --retry 5 --retry-delay 3 --max-time 20 \
      https://gateway.spineworkspace.com/health >/dev/null
  elif [[ "$1" == web || "$1" == marketing || "$1" == platform ]]; then
    node scripts/circleci/frontend-smoke.mjs "$1" prod
  elif [[ "$1" == mcp-gateway ]]; then
    curl --fail --silent --show-error --retry 5 --retry-delay 3 --max-time 20 \
      https://mcp-gateway.spineworkspace.com/health | \
      node -e 'let body="";process.stdin.on("data",chunk=>body+=chunk).on("end",()=>{const result=JSON.parse(body);if(result.status!=="healthy"||result.service!=="spine-mcp-gateway")process.exit(1)})'
  fi
}

deployment_env() {
  if [[ "$1" == mcp-gateway || "$1" == tenants ]]; then echo production; else echo prod; fi
}

rollback_service() {
  local service="$1" version="${2:-}"
  local config env
  config="$(config_for "$service")"
  env="$(deployment_env "$service")"
  if [[ "$service" == connector ]]; then
    [[ -n "$version" ]] || return 1
    # Never let Wrangler rollback force-copy newly introduced secrets onto old code.
    pnpm exec wrangler versions deploy "$version@100%" -c "$config" --env "$env" --yes
    return
  fi
  if [[ -n "$version" ]]; then
    pnpm exec wrangler rollback "$version" -c "$config" --env "$env" --yes
  else
    pnpm exec wrangler rollback -c "$config" --env "$env" --yes
  fi
}

worker_name() {
  local service="$1"
  if [[ "$service" == web || "$service" == marketing || "$service" == platform ]]; then echo "spineworkspace-$service"; return; fi
  local env
  env="$(deployment_env "$service")"
  awk -v lane="$env" '
    $0 ~ "^\\[env\\." lane "\\][[:space:]]*$" { in_prod=1; next }
    in_prod && /^\[/ { exit }
    in_prod && $1 == "name" { gsub(/"/, "", $3); print $3; exit }
  ' "$(config_for "$service")"
}

active_version() {
  local service="$1" worker response_file
  worker="$(worker_name "$service")"
  if [[ -z "$worker" ]]; then
    echo "RELEASE BLOCKED: Missing prod Worker mapping for $service" >&2
    return 1
  fi
  response_file="$REPORT_DIR/pre-${service}.json"
  # Return instead of exiting. Callers before publication abort on the status.
  # The rollback trap must keep going so one unreadable Worker does not skip
  # the remaining version restores or the saved route snapshot.
  curl --fail --silent --show-error --retry 3 \
    -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/scripts/${worker}/deployments?per_page=5" \
    -o "$response_file" || {
      echo "RELEASE BLOCKED: Could not read the active Worker version for $service" >&2
      return 1
    }
  node -e '
    const response=require(process.argv[1]);
    if (!response.success) process.exitCode = 2;
    else {
      const latest=(response.result?.deployments||[]).sort((a,b)=>b.created_on.localeCompare(a.created_on))[0];
      const versions=latest?.versions||[];
      if (versions.length!==1 || versions[0].percentage!==100 || !/^[a-f0-9-]{36}$/.test(versions[0].version_id)) process.exitCode = 2;
      else console.log(versions[0].version_id);
    }
  ' "$response_file" || {
    echo "RELEASE BLOCKED: No single active 100% Worker version for $service; require manual release review" >&2
    return 1
  }
}

# One marker describes this reviewed batch; the receipt lists its exact Workers.
# A separate deploy name avoids the generic one-component validation marker.
PRODUCTION_MARKER_NAME="spineworkspace-production-batch"
plan_production_marker() {
  if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
    node scripts/release/github-production.mjs plan "$SHA"
    return
  fi
  circleci run release plan "$PRODUCTION_MARKER_NAME" \
    --environment-name=prod --namespace=spineworkspace \
    --component-name=production-batch --target-version="$SHA"
}
update_production_marker() {
  local status="$1"
  shift
  if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
    node scripts/release/github-production.mjs update "$status"
    return
  fi
  circleci run release update "$PRODUCTION_MARKER_NAME" --status="$status" "$@"
}

if [[ "$MODE" == rollback ]]; then
  [[ -n "${RELEASE_REASON:-}" ]] || fail "Rollback requires incident/change reason"
  [[ -n "${ROLLBACK_VERSION_ID:-}" ]] || fail "Rollback requires a recorded target Worker version ID"
  node -e 'const p=require("./package.json");process.stdout.write(p.packageManager)' >/dev/null
  SERVICE="${RELEASE_SERVICE:?Service required for rollback}"
  node --input-type=module -e 'import {SERVICES} from "./scripts/release/circleci-release-plan.mjs"; if (!SERVICES.includes(process.argv[1])) process.exit(2)' "$SERVICE" || fail "Unmapped rollback service"
  if [[ "$SERVICE" == web || "$SERVICE" == marketing || "$SERVICE" == platform ]]; then
    [[ -f "${ROLLBACK_ROUTE_SNAPSHOT:-}" ]] || fail "Frontend rollback requires the original frontend-routes.json release artifact in ROLLBACK_ROUTE_SNAPSHOT"
    node scripts/release/frontend-routes.mjs validate "$ROLLBACK_ROUTE_SNAPSHOT" "$SERVICE"
  fi
  if [[ "$SERVICE" == connector ]]; then
    [[ -f "${ROLLBACK_SECRET_SNAPSHOT:-}" ]] || fail "Connector rollback requires its original connector-previous-bindings.json artifact"
    node scripts/release/connector-candidate.mjs validate-snapshot "$ROLLBACK_VERSION_ID" "$ROLLBACK_SECRET_SNAPSHOT"
  fi
  rollback_service "$SERVICE" "$ROLLBACK_VERSION_ID"
  [[ "$(active_version "$SERVICE")" == "$ROLLBACK_VERSION_ID" ]] || fail "Rollback version mismatch"
  if [[ "$SERVICE" == connector ]]; then
    node scripts/release/connector-candidate.mjs verify-rollback "$ROLLBACK_VERSION_ID" "$ROLLBACK_SECRET_SNAPSHOT"
  fi
  if [[ "$SERVICE" == web || "$SERVICE" == marketing || "$SERVICE" == platform ]]; then
    if [[ "$SERVICE" == platform ]]; then
      node scripts/release/frontend-routes.mjs restore "$ROLLBACK_ROUTE_SNAPSHOT" platform
    else
      node scripts/release/frontend-routes.mjs restore "$ROLLBACK_ROUTE_SNAPSHOT"
    fi
  else
    verify_live "$SERVICE"
  fi
  echo "Rollback complete: $SERVICE to explicitly selected version $ROLLBACK_VERSION_ID"
  exit 0
fi

[[ "$MODE" == release || "$MODE" == hotfix ]] || fail "Unknown release mode: $MODE"
[[ -n "${RELEASE_CANDIDATE_EVIDENCE:-}" ]] || fail "Production requires the reviewed dev/local and CI candidate evidence reference"

RELEASE_MODE="$MODE" node scripts/release/circleci-release-plan.mjs --output "$REPORT_DIR/plan.json"
mapfile -t TARGETS < <(node -e 'const p=require(process.argv[1]);for(const s of p.services)console.log(s)' "$REPORT_DIR/plan.json")
mapfile -t BUILD_TARGETS < <(node -e 'const p=require(process.argv[1]);for(const s of p.buildServices)console.log(s)' "$REPORT_DIR/plan.json")
SHA="$(git rev-parse HEAD)"
[[ -z "$(git status --porcelain --untracked-files=all)" ]] || fail "Production requires clean source"

if [[ "${#TARGETS[@]}" -eq 0 ]]; then
  echo "Nothing changed in deployed services since last successful production release."
  exit 0
fi

echo "CI release $MODE: ${TARGETS[*]} at immutable SHA $SHA"
if [[ " ${TARGETS[*]} " =~ [[:space:]](pipeline|govern|gateway|platform|intelligence|hermes)[[:space:]] ]]; then
  node scripts/release/production-continuity-schema.mjs preflight "$REPORT_DIR/continuity-schema-preflight.json" "${TARGETS[@]}"
fi
if [[ " ${TARGETS[*]} " == *" pipeline "* ]]; then
  node scripts/release/production-pipeline-cache-schema.mjs preflight "$REPORT_DIR/pipeline-cache-schema-preflight.json"
  node scripts/release/production-memory-schema.mjs preflight "$REPORT_DIR/memory-schema-preflight.json"
fi
if [[ " ${TARGETS[*]} " == *" gateway "* ]]; then
  node scripts/release/production-managed-connections-schema.mjs preflight "$REPORT_DIR/managed-connections-schema-preflight.json"
fi
if [[ " ${TARGETS[*]} " == *" tenants "* ]]; then
  node scripts/release/tenants-version.mjs preflight "$REPORT_DIR/tenants-preflight.json"
  node scripts/release/production-tenants-schema.mjs preflight "$REPORT_DIR/tenants-schema-preflight.json"
fi
# Owner migrations (Gateway/Govern/Pipeline/Intelligence D1 and canonical PostgreSQL) are
# applied only by the separately approved schema-prerequisites workflow. A code release
# verifies they are present and fails closed otherwise; it never changes them.
# PostgreSQL owners need PRODUCTION_SCHEMA_DATABASE_URL reaching the production Hyperdrive origin.
node scripts/release/production-owner-schema.mjs verify "$REPORT_DIR/owner-schema-verified.json" "${TARGETS[@]}"
for integration_owner in gateway connector; do
  if [[ " ${TARGETS[*]} " == *" $integration_owner "* ]]; then
    node scripts/release/managed-integrations-version.mjs "$integration_owner" preflight
  fi
done
FRONTENDS=()
for service in "${TARGETS[@]}"; do
  if [[ "$service" == web || "$service" == marketing || "$service" == platform ]]; then FRONTENDS+=("$service"); fi
done
if [[ "${#FRONTENDS[@]}" -gt 0 ]]; then
  node scripts/circleci/frontend-smoke.mjs --preflight prod
  for frontend in "${FRONTENDS[@]}"; do
    node scripts/release/frontend-version.mjs preflight "$frontend"
  done
fi
pnpm run test:deployment-policy
pnpm run check:deployment-policy
node --test scripts/release/circleci-release-plan.test.mjs scripts/release/github-production.test.mjs scripts/release/production-prerequisites.test.mjs scripts/release/production-memory-schema.test.mjs scripts/release/production-pipeline-cache-schema.test.mjs scripts/release/production-continuity-schema.test.mjs scripts/release/production-managed-connections-schema.test.mjs scripts/release/frontend-routes.test.mjs scripts/release/frontend-version.test.mjs scripts/release/managed-integrations-version.test.mjs scripts/release/connector-candidate.test.mjs scripts/release/source-credentials.test.mjs scripts/release/fabric-release-artifacts.test.mjs scripts/release/platform-bootstrap.test.mjs scripts/release/bootstrap-platform-production.test.mjs scripts/release/gateway-version.test.mjs scripts/release/mcp-gateway-version.test.mjs scripts/circleci/frontend-entry.test.mjs scripts/circleci/opennext-preview-props.test.mjs scripts/circleci/frontend-theme.test.mjs scripts/release/push-release-tag.test.mjs
pnpm run check:architecture
node --test scripts/release/tenants-version.test.mjs scripts/release/production-tenants-schema.test.mjs scripts/release/production-owner-schema.test.mjs
node --test scripts/check-governed-wiring-bindings.test.mjs
pnpm run check:governed-wiring-bindings
pnpm run fabric:check
pnpm run test:governed-chain
bash scripts/check-runtime-boundaries.sh
bash scripts/check-web-authority.sh
pnpm --filter @spineworkspace/signals typecheck
pnpm --filter @spineworkspace/signals test
node scripts/check-evidence.mjs

for service in "${BUILD_TARGETS[@]}"; do
  echo "BUILD + PREFLIGHT $service"
  if [[ "$service" == mcp-connector ]]; then
    node scripts/release/mcp-connector-version.mjs source
  fi
  case "$service" in
    web|marketing|platform)
      if [[ "$service" == marketing ]]; then pnpm --filter @spineworkspace/marketing test; fi
      # Shared packages such as contracts, sdk and spine-schema publish an uncommitted dist/,
      # so build the app's workspace dependencies before the Cloudflare build imports them.
      pnpm exec turbo run build --filter="@spineworkspace/$service^..."
      pnpm --filter "@spineworkspace/$service" build:cf:prod
      pnpm exec wrangler deploy -c "apps/$service/wrangler.jsonc" --env prod --dry-run
      ;;
    context-fetch)
      bash scripts/cloudflare-workers-build.sh context-fetch prod build
      ;;
    mcp-gateway)
      node scripts/release/mcp-gateway-version.mjs preflight
      pnpm --filter spine-mcp-gateway typecheck
      pnpm --filter spine-mcp-gateway test
      pnpm exec wrangler deploy -c apps/mcp-servers/wrangler.toml --env production --keep-vars --dry-run
      ;;
    tenants)
      pnpm exec turbo run build --filter="./services/tenants..."
      pnpm --filter @spineworkspace/tenants typecheck
      pnpm --filter @spineworkspace/tenants test
      pnpm exec wrangler deploy -c services/tenants/wrangler.toml --env production --keep-vars --dry-run
      ;;
    *)
      pnpm exec turbo run build --filter="./services/$service..."
      if [[ "$service" == connector ]]; then
        node scripts/release/connector-candidate.mjs preflight "$SHA"
      fi
      pnpm run release:check -- --environment prod --service "$service"
      pnpm run release:deploy -- --environment prod --service "$service" --dry-run
      ;;
  esac
done
# Fabric compilation regenerates exactly these Gateway and Console artifacts.
# Prove both lanes describe this SHA and the same sanitized projection, reject
# every other source change, and retain hashes only before any release mutation.
node scripts/release/fabric-release-artifacts.mjs "$SHA" "$REPORT_DIR"
if [[ "${#FRONTENDS[@]}" -gt 0 ]]; then
  node scripts/release/frontend-routes.mjs snapshot "$REPORT_DIR/frontend-routes.json" "${FRONTENDS[@]}"
fi

# Validation jobs stop before tags, deployments or route mutations.
if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]; then
  for service in "${TARGETS[@]}"; do active_version "$service" >/dev/null; done
  echo "Production candidate validated at $SHA; no publication performed."
  exit 0
fi

# All validation precedes the first production mutation. Prove that CircleCI
# can publish its immutable success marker *before* modifying live Workers.
# This tag identifies only the receipt's explicit targets, never a fleet baseline.
if [[ " ${TARGETS[*]} " == *" pipeline "* ]]; then
  node scripts/release/production-pipeline-cache-schema.mjs preflight "$REPORT_DIR/pipeline-cache-schema-prepublish.json"
fi
if [[ " ${TARGETS[*]} " =~ [[:space:]](pipeline|govern|gateway|platform|intelligence|hermes)[[:space:]] ]]; then
  node scripts/release/production-continuity-schema.mjs preflight "$REPORT_DIR/continuity-schema-prepublish.json" "${TARGETS[@]}"
fi
TAG="spine-release-$(date -u +%Y%m%dT%H%M%SZ)-${SHA:0:12}"
git tag "$TAG" "$SHA"
push_release_tag --dry-run origin "refs/tags/$TAG" || fail "Cannot record a successful release tag; deployment cancelled"

declare -a PUBLISHED=()
declare -A PREVIOUS_VERSION=()
for service in "${TARGETS[@]}"; do
  PREVIOUS_VERSION["$service"]="$(active_version "$service")"
  if [[ "$service" == connector ]]; then
    node scripts/release/connector-candidate.mjs snapshot "${PREVIOUS_VERSION[$service]}" "$REPORT_DIR/connector-previous-bindings.json"
  fi
done
declare -A FRONTEND_VERSION=()
MARKER_PLANNED=false
TAG_PERSISTED=false
rollback_published() {
  local exit_code="$1" rollback_failed=0 version
  trap - ERR EXIT
  if [[ "$exit_code" -ne 0 && "$TAG_PERSISTED" != true && "${#PUBLISHED[@]}" -gt 0 ]]; then
    echo "Production verification failed; rolling back changed Workers in reverse order" >&2
    for ((i=${#PUBLISHED[@]}-1; i>=0; i--)); do
      rollback_service "${PUBLISHED[$i]}" "${PREVIOUS_VERSION[${PUBLISHED[$i]}]}" || rollback_failed=1
      version="$(active_version "${PUBLISHED[$i]}")" || rollback_failed=1
      [[ -n "${version:-}" && "$version" == "${PREVIOUS_VERSION[${PUBLISHED[$i]}]}" ]] || rollback_failed=1
      if [[ "${PUBLISHED[$i]}" == connector ]]; then
        node scripts/release/connector-candidate.mjs verify-rollback "${PREVIOUS_VERSION[connector]}" "$REPORT_DIR/connector-previous-bindings.json" || rollback_failed=1
      fi
    done
    if [[ -f "$REPORT_DIR/frontend-routes.json" ]]; then
      node scripts/release/frontend-routes.mjs restore "$REPORT_DIR/frontend-routes.json" || rollback_failed=1
    fi
    if [[ "$rollback_failed" -ne 0 ]]; then
      echo "CRITICAL: One or more automatic rollbacks failed. Manual incident response required." >&2
    fi
  fi
  if [[ "$exit_code" -ne 0 && "$TAG_PERSISTED" != true ]]; then
    if [[ -f "$REPORT_DIR/release-receipt.json" ]]; then
      node -e '
        const fs = require("fs"); const file = process.argv[1];
        const receipt = JSON.parse(fs.readFileSync(file, "utf8"));
        receipt.status = "FAILED";
        fs.writeFileSync(file, JSON.stringify(receipt, null, 2) + "\n");
      ' "$REPORT_DIR/release-receipt.json" || echo "CRITICAL: Could not correct failed release receipt" >&2
    fi
    if [[ "$MARKER_PLANNED" == true ]]; then
      if [[ "$rollback_failed" -ne 0 ]]; then
        # The attempted version may still be live. Never tell CircleCI the old
        # batch was restored when a Worker or custom-domain restore failed.
        update_production_marker FAILED --keep-target-version-live ||
          echo "CRITICAL: Could not mark partially live failed production batch in CircleCI" >&2
      else
        update_production_marker FAILED || echo "CRITICAL: Could not mark failed production batch in CircleCI" >&2
      fi
    fi
  elif [[ "$exit_code" -ne 0 ]]; then
    echo "CRITICAL: Release $TAG is live with a persisted tag and receipt; inspect and reconcile the CircleCI production-batch marker. Marker transport failure must not roll back a tagged release." >&2
  fi
  exit "$exit_code"
}
trap 'rollback_published $?' EXIT

# All source, credential, route and active-version gates have passed. Create a
# single aggregate marker immediately before the first Worker version upload.
plan_production_marker
MARKER_PLANNED=true
update_production_marker RUNNING

# Additive schema creation is part of protected publication, after validation
# and approval. Rollback preserves these tables and any subsequently received data.
if [[ " ${TARGETS[*]} " == *" pipeline "* ]]; then
  RELEASE_SCHEMA_PUBLISH=true node scripts/release/production-memory-schema.mjs apply "$REPORT_DIR/memory-schema-applied.json"
fi
if [[ " ${TARGETS[*]} " == *" gateway "* ]]; then
  RELEASE_SCHEMA_PUBLISH=true node scripts/release/production-managed-connections-schema.mjs apply "$REPORT_DIR/managed-connections-schema-applied.json"
fi
if [[ " ${TARGETS[*]} " == *" tenants "* ]]; then
  RELEASE_SCHEMA_PUBLISH=true node scripts/release/production-tenants-schema.mjs apply "$REPORT_DIR/tenants-schema-applied.json"
fi

# Upload frontends lazily, after their selected backend providers are live.
# Both frontend versions must still pass their identity/binding checks before
# either frontend is activated or custom-domain ownership can change.
FRONTEND_TAG="${SHA:0:12}-${RELEASE_WORKFLOW_ID:?CI workflow identity required}"
FRONTEND_MESSAGE="$(node scripts/release/frontend-version.mjs message "$SHA")"
FRONTENDS_UPLOADED=false

for service in "${TARGETS[@]}"; do
  if [[ ( "$service" == web || "$service" == marketing || "$service" == platform ) && "$FRONTENDS_UPLOADED" != true ]]; then
    for frontend in "${FRONTENDS[@]}"; do
      [[ "$(active_version "$frontend")" == "${PREVIOUS_VERSION[$frontend]}" ]] || fail "Concurrent frontend version change"
      pnpm --filter "@spineworkspace/$frontend" exec opennextjs-cloudflare upload --env prod \
        --tag "$FRONTEND_TAG" --message "$FRONTEND_MESSAGE"
      FRONTEND_VERSION["$frontend"]="$(node scripts/release/frontend-version.mjs uploaded "$frontend" "$FRONTEND_TAG" "$SHA")"
    done
    FRONTENDS_UPLOADED=true
  fi
  if [[ "$service" == connector ]]; then
    [[ "$(active_version connector)" == "${PREVIOUS_VERSION[connector]}" ]] || fail "Concurrent Connector version change"
    CONNECTOR_VERSION="$(node scripts/release/connector-candidate.mjs "$FRONTEND_TAG" "$SHA")"
    [[ "$(active_version connector)" == "${PREVIOUS_VERSION[connector]}" ]] || fail "Concurrent Connector version change after candidate upload"
  fi
  echo "DEPLOY $service"
  if [[ "$service" == web || "$service" == marketing || "$service" == platform ]]; then
    [[ "$(active_version "$service")" == "${PREVIOUS_VERSION[$service]}" ]] || fail "Concurrent frontend version change"
  elif [[ "$service" == mcp-gateway ]]; then
    [[ "$(active_version "$service")" == "${PREVIOUS_VERSION[$service]}" ]] || fail "Concurrent public MCP gateway version change"
    node scripts/release/mcp-gateway-version.mjs preflight
  elif [[ "$service" == tenants ]]; then
    [[ "$(active_version tenants)" == "${PREVIOUS_VERSION[tenants]}" ]] || fail "Concurrent Tenants version change"
    node scripts/release/tenants-version.mjs preflight "$REPORT_DIR/tenants-prepublish.json"
  fi
  # Register before attempting publication: Wrangler can mutate a Worker and
  # subsequently return failure, so the rollback must still include it.
  PUBLISHED+=("$service")
  case "$service" in
    connector)
      pnpm exec wrangler versions deploy "${CONNECTOR_VERSION}@100%" -c services/connector/wrangler.toml --env prod --yes
      ;;
    web|marketing|platform)
      pnpm --filter "@spineworkspace/$service" exec wrangler versions deploy "${FRONTEND_VERSION[$service]}@100%" --env prod --yes
      ;;
    context-fetch)
      pnpm exec wrangler deploy -c services/context-fetch/wrangler.toml --env prod --keep-vars
      ;;
    mcp-gateway)
      pnpm exec wrangler deploy -c apps/mcp-servers/wrangler.toml --env production --keep-vars
      ;;
    tenants)
      pnpm exec wrangler deploy -c services/tenants/wrangler.toml --env production --keep-vars --tag "$FRONTEND_TAG" --message "$FRONTEND_MESSAGE"
      ;;
    *)
      pnpm run release:deploy -- --environment prod --service "$service" --confirm-production
      ;;
  esac
  if [[ "$service" == gateway || "$service" == connector ]]; then
    node scripts/release/managed-integrations-version.mjs "$service" "$(active_version "$service")"
  fi
  # The Gateway health route can succeed without its Neon Auth issuer.
  if [[ "$service" == gateway ]]; then
    node scripts/release/gateway-version.mjs "$(active_version gateway)"
  elif [[ "$service" == mcp-gateway ]]; then
    node scripts/release/mcp-gateway-version.mjs "$(active_version mcp-gateway)"
  elif [[ "$service" == mcp-connector ]]; then
    node scripts/release/mcp-connector-version.mjs "$(active_version mcp-connector)"
  elif [[ "$service" == tenants ]]; then
    node scripts/release/tenants-version.mjs "$(active_version tenants)" "$REPORT_DIR/tenants-version.json" "$SHA"
  fi
  # Solution doors cannot be checked until both compatible frontends own their routes.
  if [[ "$service" != marketing && "$service" != platform ]]; then verify_live "$service"; fi
done
if [[ -f "$REPORT_DIR/frontend-routes.json" ]]; then
  node scripts/release/frontend-routes.mjs apply "$REPORT_DIR/frontend-routes.json"
  for frontend in "${FRONTENDS[@]}"; do verify_live "$frontend"; done
fi

declare -A DEPLOYED_VERSION=()
for service in "${TARGETS[@]}"; do
  DEPLOYED_VERSION["$service"]="$(active_version "$service")"
done

pnpm run release:verify

version_map_json() {
  local -n versions="$1"
  local pairs=() service
  for service in "${TARGETS[@]}"; do pairs+=("$service" "${versions[$service]}"); done
  node -e 'const m={}; for(let i=1; i<process.argv.length; i+=2) m[process.argv[i]]=process.argv[i+1]; console.log(JSON.stringify(m))' "${pairs[@]}"
}

# Generate comprehensive machine-readable release and verification receipt
node -e '
const fs = require("fs");
const plan = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const targets = process.argv[2].split(" ").filter(Boolean);
const prevVersions = JSON.parse(process.argv[3]);
const depVersions = JSON.parse(process.argv[4]);
const tag = process.argv[5];
const sha = process.argv[6];
const mode = process.argv[7];
const buildNum = process.argv[8] || "local";
const workflowId = process.argv[9] || "local";
const pipelineId = process.argv[10] || "local";
const generatedConfig = JSON.parse(fs.readFileSync(process.argv[12], "utf8"));

const deployments = targets.map((s) => ({
  service: s,
  previousVersionId: prevVersions[s] || null,
  deployedVersionId: depVersions[s] || null,
  liveSmokeCheck: ["gateway", "mcp-gateway", "web", "marketing", "platform"].includes(s) ? "PASS" : "NOT_RUN",
  bindingCheck: ["gateway", "connector", "mcp-gateway", "mcp-connector", "tenants", "web", "marketing", "platform"].includes(s) ? "PASS" : "NOT_RUN",
}));

const rollbackManifest = {};
for (const s of targets) {
  rollbackManifest[s] = prevVersions[s] || null;
}

const receipt = {
  schema: "spineworkspace/production-release-receipt/v1",
  status: "SUCCESS",
  releaseTag: tag,
  sourceCommitSha: sha,
  generatedConfig,
  mode,
  candidateEvidenceReference: process.env.RELEASE_CANDIDATE_EVIDENCE || null,
  continuitySchemaEvidence: targets.some(s => ["pipeline", "govern", "gateway", "platform", "intelligence", "hermes"].includes(s)) ? "continuity-schema-prepublish.json" : null,
  pipelineCacheSchemaEvidence: targets.includes("pipeline") ? "pipeline-cache-schema-prepublish.json" : null,
  frontendRouteSnapshot: targets.some(s => ["web", "marketing", "platform"].includes(s)) ? "frontend-routes.json" : null,
  tenantsEvidence: targets.includes("tenants") ? {
    schema: "tenants-schema-applied.json", version: "tenants-version.json",
    assertionValueMatchVerified: false,
  } : null,
  baselineTag: plan.baselineTag || null,
  baselineCommitSha: plan.baseline || null,
  deployedAt: new Date().toISOString(),
  serviceDeployments: deployments,
  postReleaseVerification: {
    releaseVerify: "PASS",
    gatewayHealth: "PASS",
  },
  rollbackReference: rollbackManifest,
  github: process.env.GITHUB_ACTIONS === "true" ? {
    runId: process.env.GITHUB_RUN_ID,
    runAttempt: process.env.GITHUB_RUN_ATTEMPT,
    runUrl: `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`,
  } : null,
  circleci: process.env.GITHUB_ACTIONS === "true" ? null : {
    buildNum,
    workflowId,
    pipelineId,
  },
};

fs.writeFileSync(process.argv[11], JSON.stringify(receipt, null, 2) + "\n");
' "$REPORT_DIR/plan.json" \
  "${TARGETS[*]}" \
  "$(version_map_json PREVIOUS_VERSION)" \
  "$(version_map_json DEPLOYED_VERSION)" \
  "$TAG" "$SHA" "$MODE" "${CIRCLE_BUILD_NUM:-local}" "${CIRCLE_WORKFLOW_ID:-local}" "${CIRCLE_PIPELINE_ID:-local}" \
  "$REPORT_DIR/release-receipt.json" "$REPORT_DIR/generated-config.json"

push_release_tag origin "refs/tags/$TAG" || fail "Production tag could not be persisted"
TAG_PERSISTED=true
# A terminal marker update follows both the immutable tag and success receipt.
# If CircleCI rejects this update, keep the verified tagged release live and
# fail the job loudly for marker reconciliation rather than falsely rolling it back.
update_production_marker SUCCESS
echo "SUCCESS: immutable production release $TAG"
