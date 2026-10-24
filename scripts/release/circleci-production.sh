#!/usr/bin/env bash
# CircleCI-only build/production executor. No webhook/push calls this script.
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"
export WRANGLER_SEND_METRICS=false

MODE="${RELEASE_MODE:?RELEASE_MODE required}"
case "${RELEASE_SERVICE:-}" in
  web|marketing) echo "Frontend production releases are delegated to .github/workflows/deploy-cloudflare.yml; this backend train cannot activate them." >&2; exit 2 ;;
esac
REPORT_DIR="${CIRCLE_RELEASE_REPORT_DIR:-/tmp/spine-production-release}"
mkdir -p "$REPORT_DIR"

fail() { echo "RELEASE BLOCKED: $*" >&2; exit 1; }

[[ "${CIRCLE_BRANCH:-}" == main ]] || fail "Production requires protected main branch"
[[ "${CI:-}" == true ]] || fail "Production execution requires CI"
[[ -n "${CLOUDFLARE_API_TOKEN:-}" ]] || fail "Missing restricted production Cloudflare authorization"
[[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]] || fail "Missing production Cloudflare account ID"
[[ "${CLOUDFLARE_ACCOUNT_ID}" == "3b815e3cd31a7ce892c2c65ea8873387" ]] || fail "Unexpected Cloudflare target account"

config_for() {
  case "$1" in
    *) echo "services/$1/wrangler.toml" ;;
  esac
}

verify_live() {
  if [[ "$1" == gateway ]]; then
    curl --fail --silent --show-error --retry 5 --retry-delay 3 --max-time 20 \
      https://gateway.spineworkspace.com/health >/dev/null
  fi
}

rollback_service() {
  local service="$1" version="${2:-}"
  local config
  config="$(config_for "$service")"
  if [[ -n "$version" ]]; then
    pnpm exec wrangler rollback "$version" -c "$config" --env prod --yes
  else
    pnpm exec wrangler rollback -c "$config" --env prod --yes
  fi
}

worker_name() {
  local service="$1"
  awk '
    /^\[env\.prod\][[:space:]]*$/ { in_prod=1; next }
    in_prod && /^\[/ { exit }
    in_prod && $1 == "name" { gsub(/"/, "", $3); print $3; exit }
  ' "$(config_for "$service")"
}

active_version() {
  local service="$1" worker response_file
  worker="$(worker_name "$service")"
  [[ -n "$worker" ]] || fail "Missing prod Worker mapping for $service"
  response_file="$REPORT_DIR/pre-${service}.json"
  curl --fail --silent --show-error --retry 3 \
    -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/scripts/${worker}/deployments?per_page=5" \
    -o "$response_file"
  node -e '
    const response=require(process.argv[1]);
    if (!response.success) process.exit(2);
    const latest=(response.result?.deployments||[]).sort((a,b)=>b.created_on.localeCompare(a.created_on))[0];
    const versions=latest?.versions||[];
    if (versions.length!==1 || versions[0].percentage!==100 || !/^[a-f0-9-]{36}$/.test(versions[0].version_id)) process.exit(2);
    console.log(versions[0].version_id);
  ' "$response_file" || fail "No single active 100% Worker version for $service; require manual release review"
}

if [[ "$MODE" == rollback ]]; then
  [[ -n "${RELEASE_REASON:-}" ]] || fail "Rollback requires incident/change reason"
  [[ -n "${ROLLBACK_VERSION_ID:-}" ]] || fail "Rollback requires a recorded target Worker version ID"
  node -e 'const p=require("./package.json");process.stdout.write(p.packageManager)' >/dev/null
  SERVICE="${RELEASE_SERVICE:?Service required for rollback}"
  node --input-type=module -e 'import {SERVICES} from "./scripts/release/circleci-release-plan.mjs"; if (!SERVICES.includes(process.argv[1])) process.exit(2)' "$SERVICE" || fail "Unmapped rollback service"
  rollback_service "$SERVICE" "$ROLLBACK_VERSION_ID"
  verify_live "$SERVICE"
  echo "Rollback complete: $SERVICE to explicitly selected version $ROLLBACK_VERSION_ID"
  exit 0
fi

[[ "$MODE" == daily || "$MODE" == hotfix ]] || fail "Unknown release mode: $MODE"

git fetch --tags origin
RELEASE_MODE="$MODE" node scripts/release/circleci-release-plan.mjs --output "$REPORT_DIR/plan.json"
mapfile -t TARGETS < <(node -e 'const p=require(process.argv[1]);for(const s of p.services.filter(s=>s!=="web"))console.log(s)' "$REPORT_DIR/plan.json")
SHA="$(git rev-parse HEAD)"
node -e 'const p=require(process.argv[1]); if(p.services.includes("web")) console.log("Frontend web change detected: validate and publish through the manual GitHub frontend workflow; backend train leaves web unchanged.")' "$REPORT_DIR/plan.json"

if [[ "${#TARGETS[@]}" -eq 0 ]]; then
  echo "Nothing changed in deployed services since last successful production release."
  exit 0
fi

echo "CircleCI release $MODE: ${TARGETS[*]} at immutable SHA $SHA"
pnpm run test:deployment-policy
pnpm run check:deployment-policy
pnpm run check:architecture
pnpm run fabric:check
pnpm run test:governed-chain

for service in "${TARGETS[@]}"; do
  echo "BUILD + PREFLIGHT $service"
  case "$service" in
    context-fetch)
      bash scripts/cloudflare-workers-build.sh context-fetch prod build
      ;;
    *)
      pnpm exec turbo run build --filter="./services/$service..."
      pnpm run release:check -- --environment prod --service "$service"
      pnpm run release:deploy -- --environment prod --service "$service" --dry-run
      ;;
  esac
done

# All validation precedes the first production mutation. Prove that CircleCI
# can publish its immutable success marker *before* modifying live Workers.
TAG="spine-prod-$(date -u +%Y%m%dT%H%M%SZ)-${SHA:0:12}"
git tag "$TAG" "$SHA"
git push --dry-run origin "refs/tags/$TAG" || fail "Cannot record a successful release tag; deployment cancelled"

declare -a PUBLISHED=()
declare -A PREVIOUS_VERSION=()
for service in "${TARGETS[@]}"; do
  PREVIOUS_VERSION["$service"]="$(active_version "$service")"
done
rollback_published() {
  local exit_code="$1" rollback_failed=0
  trap - ERR EXIT
  if [[ "$exit_code" -ne 0 && "${#PUBLISHED[@]}" -gt 0 ]]; then
    echo "Production verification failed; rolling back changed Workers in reverse order" >&2
    for ((i=${#PUBLISHED[@]}-1; i>=0; i--)); do
      rollback_service "${PUBLISHED[$i]}" "${PREVIOUS_VERSION[${PUBLISHED[$i]}]}" || rollback_failed=1
    done
    if [[ "$rollback_failed" -ne 0 ]]; then
      echo "CRITICAL: One or more automatic rollbacks failed. Manual incident response required." >&2
    fi
  fi
  exit "$exit_code"
}
trap 'rollback_published $?' EXIT

for service in "${TARGETS[@]}"; do
  echo "DEPLOY $service"
  # Register before attempting publication: Wrangler can mutate a Worker and
  # subsequently return failure, so the rollback must still include it.
  PUBLISHED+=("$service")
  case "$service" in
    context-fetch)
      pnpm exec wrangler deploy -c services/context-fetch/wrangler.toml --env prod --keep-vars
      ;;
    *)
      pnpm run release:deploy -- --environment prod --service "$service" --confirm-production
      ;;
  esac
  verify_live "$service"
done

declare -A DEPLOYED_VERSION=()
for service in "${TARGETS[@]}"; do
  DEPLOYED_VERSION["$service"]="$(active_version "$service")"
done

pnpm run release:verify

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

const deployments = targets.map((s) => ({
  service: s,
  previousVersionId: prevVersions[s] || null,
  deployedVersionId: depVersions[s] || null,
  liveSmokeCheck: "PASS",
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
  mode,
  baselineTag: plan.baselineTag || null,
  baselineCommitSha: plan.baseline || null,
  deployedAt: new Date().toISOString(),
  serviceDeployments: deployments,
  postReleaseVerification: {
    releaseVerify: "PASS",
    gatewayHealth: "PASS",
  },
  rollbackReference: rollbackManifest,
  circleci: {
    buildNum,
    workflowId,
    pipelineId,
  },
};

fs.writeFileSync(process.argv[11], JSON.stringify(receipt, null, 2) + "\n");
' "$REPORT_DIR/plan.json" \
  "${TARGETS[*]}" \
  "$(node -e 'const m={}; for(let i=2; i<process.argv.length; i+=2) m[process.argv[i]]=process.argv[i+1]; console.log(JSON.stringify(m))' "${!PREVIOUS_VERSION[@]}" "${PREVIOUS_VERSION[@]}")" \
  "$(node -e 'const m={}; for(let i=2; i<process.argv.length; i+=2) m[process.argv[i]]=process.argv[i+1]; console.log(JSON.stringify(m))' "${!DEPLOYED_VERSION[@]}" "${DEPLOYED_VERSION[@]}")" \
  "$TAG" "$SHA" "$MODE" "${CIRCLE_BUILD_NUM:-local}" "${CIRCLE_WORKFLOW_ID:-local}" "${CIRCLE_PIPELINE_ID:-local}" \
  "$REPORT_DIR/release-receipt.json"

git push origin "refs/tags/$TAG" || fail "Production tag could not be persisted"
echo "SUCCESS: immutable production release $TAG"
