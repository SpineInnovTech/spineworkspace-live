#!/usr/bin/env bash
# Validates the Cloudflare Worker release profile against Platform Lock v1.0.
# It is intentionally configuration-only: it never calls the Cloudflare API.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

ENVIRONMENT="test"
CANONICAL_PROFILE="customer-zero"
SERVICE="core"

usage() {
  cat <<'EOF'
Usage: scripts/release/validate-platform-deployment.sh [options]

Options:
  --environment <dev|customer-zero|external>  Deployment profile to validate (default: customer-zero)
                                              Aliases: test -> customer-zero, prod -> external
  --service <core|name>                      Core release profile or one core service (default: core)
  --help                                     Show this help

The 3 Canonical Platform Profiles:
  1. dev           - Local sandbox / development
  2. customer-zero - SpineWorkspace internal dogfooding (test environment)
  3. external      - Production multi-tenant enterprise surface (prod environment)

The core profile does not include the Gateway. Gateway publication is an
explicit promotion via --service gateway, and only when its source or
deployment configuration changed.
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
  dev|development|local)
    ENVIRONMENT="dev"
    CANONICAL_PROFILE="dev"
    ;;
  test|customer-zero|customer_zero|cz)
    ENVIRONMENT="test"
    CANONICAL_PROFILE="customer-zero"
    ;;
  prod|production|external|external-users|external_users)
    ENVIRONMENT="prod"
    CANONICAL_PROFILE="external"
    ;;
  *)
    echo "Environment must be one of: dev (local), customer-zero (test), external (prod)." >&2
    exit 2
    ;;
esac

# This is the current deployable platform profile. It deliberately contains
# only Workers with explicit test and prod configurations; a Worker without
# those surfaces must be completed before it is added here.
# Gateway is intentionally absent. Core validation must not treat it as part
# of an application or service release. It remains a named promotion target.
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
GATEWAY_SERVICE="gateway"
# Loader and the foundational authorities are explicit standalone targets;
# the default core fleet is unchanged.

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

contains_core_service() {
  local candidate="$1"
  local service
  for service in "${CORE_SERVICES[@]}"; do
    [[ "$service" == "$candidate" ]] && return 0
  done
  return 1
}

# A named service is releasable when config/deployments/deployment-ownership.json marks it a release
# target. Reading that manifest keeps the validator from drifting behind the ownership ledger: a unit
# added there becomes deployable without a second hardcoded list.
is_release_target() {
  local candidate="$1"
  node -e '
    const fs = require("node:fs");
    const file = "config/deployments/deployment-ownership.json";
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    const unit = (manifest.units || []).find((entry) => entry.id === process.argv[1]);
    process.exit(unit && unit.releaseTarget ? 0 : 1);
  ' "$candidate" 2>/dev/null
}

if [[ "$SERVICE" == "all" ]]; then
  echo '"all" is intentionally not a release target. Use "core" or one named core service.' >&2
  exit 2
fi

if [[ "$SERVICE" == "core" ]]; then
  TARGET_SERVICES=("${CORE_SERVICES[@]}")
elif [[ "$SERVICE" == "$GATEWAY_SERVICE" ]] || contains_core_service "$SERVICE" || is_release_target "$SERVICE"; then
  TARGET_SERVICES=("$SERVICE")
else
  echo "Unknown core release service: $SERVICE" >&2
  printf 'Allowed services: core, gateway, or any named release target in config/deployments/deployment-ownership.json (previous explicit list: %s)\n' "${CORE_SERVICES[*]}" >&2
  exit 2
fi

# Names and disjoint IDs alone cannot detect absent non-inherited bindings.
if [[ "$ENVIRONMENT" != "dev" && ( "$SERVICE" == "loader" || "$SERVICE" == "connector-sync" || "$SERVICE" == "core" ) ]]; then
  node scripts/release/initial-data-bindings.mjs "$ENVIRONMENT"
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
echo "Validating SpineWorkspace ${CANONICAL_PROFILE} (${ENVIRONMENT}) release surface"
echo

for service in "${TARGET_SERVICES[@]}"; do
  config="$(service_config "$service")"

  if [[ ! -f "$config" ]]; then
    echo "FAIL  ${service}: missing ${config}"
    failed=1
    continue
  fi

  entry="$(node scripts/release/entry-point.mjs "$config" 2>/dev/null || true)"
  if [[ -z "$entry" ]]; then
    echo "FAIL  ${service}: missing Worker entry point"
    failed=1
    continue
  fi

  # Source stage for OpenNext units: configuration and build script must exist. The generated entry point
  # (.open-next/worker.js) is produced by build:cf during the deploy step and is never committed.
  if [[ "$entry" == .open-next/* ]]; then
    unit_dir="$(dirname "$config")"
    if [[ ! -f "$unit_dir/open-next.config.ts" ]]; then
      echo "FAIL  ${service}: OpenNext entry point without open-next.config.ts"
      failed=1
      continue
    fi
    if ! node -e 'const p=require(process.argv[1]);process.exit(Object.keys(p.scripts||{}).some((k)=>k.startsWith("build:cf"))?0:1)' "$unit_dir/package.json" 2>/dev/null; then
      echo "FAIL  ${service}: OpenNext unit without a build:cf script"
      failed=1
      continue
    fi
    echo "OK    ${service} OpenNext source (artifacts produced by build:cf at deploy)"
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

  if [[ "$ENVIRONMENT" == "prod" && "$name" != *-prod && "$name" != spineworkspace-* ]]; then
    # Prod workers either keep the legacy -prod suffix or carry the canonical
    # spineworkspace-* fleet name (ADR-2026-09-28-01: gateway, pipeline,
    # context-fetch, intelligence already live as spineworkspace-* on prod).
    echo "FAIL  ${service}: prod Worker must end in -prod or be spineworkspace-* (found ${name})"
    failed=1
    continue
  fi

  echo "OK    ${service} -> ${name}"
done

# --- Custom-domain route uniqueness -----------------------------------------
# A custom domain claimed in more than one section means the last deploy wins,
# so a routine default-env deploy can silently repoint a published endpoint.
section_route_patterns() {
  local config="$1" header="$2"
  awk -v header="$header" '
    header == "" {
      if ($0 ~ /^\[/) exit
      if ($0 ~ /custom_domain[[:space:]]*=[[:space:]]*true/) print
      next
    }
    $0 == header { in_section = 1; next }
    in_section && /^\[/ { exit }
    in_section && /custom_domain[[:space:]]*=[[:space:]]*true/ { print }
  ' "$config" | { grep -o 'pattern[[:space:]]*=[[:space:]]*"[^"]*"' || true; } | sed 's/.*"\(.*\)"/\1/'
}

for service in "${TARGET_SERVICES[@]}"; do
  config="$(service_config "$service")"
  [[ -f "$config" ]] || continue

  duplicate_routes="$(
    {
      section_route_patterns "$config" ""
      section_route_patterns "$config" "[env.test]"
      section_route_patterns "$config" "[env.prod]"
    } | sort | uniq -d
  )"

  if [[ -n "$duplicate_routes" ]]; then
    echo "FAIL  ${service}: custom domain claimed in more than one section:"
    echo "$duplicate_routes" | sed 's/^/        /'
    failed=1
  else
    echo "OK    ${service} route uniqueness"
  fi
done

# --- Test/prod binding-target disjointness ----------------------------------
# Platform rule: test and prod must never share a D1, KV, R2, Queue or service
# binding target. A friendly resource name is not isolation; the physical
# binding ID must differ.
env_binding_targets() {
  local config="$1" environment="$2"
  awk -v env="$environment" '
    /^\[/ {
      target1 = "[env." env "."
      target2 = "[[env." env "."
      target3 = "[env." env "]"
      in_section = (index($0, target1) == 1 || index($0, target2) == 1 || index($0, target3) == 1) ? 1 : 0
      next
    }
    in_section && ($1 == "database_id" || $1 == "id" || $1 == "bucket_name" || \
                   $1 == "queue" || $1 == "service") {
      gsub(/"/, "", $3); print $1 "=" $3
    }
  ' "$config" | sort -u
}

# The MCP Connector isolation is an explicit Platform Lock invariant, so it
# remains checked even for a single-service validation of another Worker.
# Canonical deployed identities (wrangler [env.test] / [env.prod] + inventory):
#   test = mcp-connector-test
#   prod = mcp-connector-prod
# Legacy spineworkspace-mcp-connector remains in inventory/gateway mesh bindings
# but is not the wrangler [env.prod] deploy target. The check still requires
# distinct workers, distinct binding targets, distinct routes, and no
# cross-environment service binding.
MCP_CONFIG="services/mcp-connector/wrangler.toml"
MCP_TEST_WORKER="mcp-connector-test"
MCP_PROD_WORKER="spineworkspace-mcp-connector"
if [[ -f "$MCP_CONFIG" ]]; then
  test_name="$(environment_worker_name "$MCP_CONFIG" test)"
  prod_name="$(environment_worker_name "$MCP_CONFIG" prod)"
  mcp_failed=0
  if [[ "$test_name" != "$MCP_TEST_WORKER" || "$prod_name" != "$MCP_PROD_WORKER" ]]; then
    echo "FAIL  mcp-connector isolation: expected test ${MCP_TEST_WORKER} and prod ${MCP_PROD_WORKER} (found test ${test_name:-<empty>}, prod ${prod_name:-<empty>})"
    mcp_failed=1
  fi
  if [[ -n "$test_name" && "$test_name" == "$prod_name" ]]; then
    echo "FAIL  mcp-connector isolation: test worker and prod worker are the same"
    mcp_failed=1
  fi

  mcp_shared="$(comm -12 \
    <(env_binding_targets "$MCP_CONFIG" test) \
    <(env_binding_targets "$MCP_CONFIG" prod))"
  if [[ -n "$mcp_shared" ]]; then
    echo "FAIL  mcp-connector isolation: test and prod share binding targets:"
    echo "$mcp_shared" | sed 's/^/        /'
    mcp_failed=1
  fi

  mcp_test_services="$(env_binding_targets "$MCP_CONFIG" test | awk -F= '$1=="service" { print $2 }')"
  mcp_prod_services="$(env_binding_targets "$MCP_CONFIG" prod | awk -F= '$1=="service" { print $2 }')"
  if printf '%s\n' "$mcp_test_services" | grep -qx "$MCP_PROD_WORKER"; then
    echo "FAIL  mcp-connector isolation: test binds the prod worker ${MCP_PROD_WORKER}"
    mcp_failed=1
  fi
  if printf '%s\n' "$mcp_prod_services" | grep -qx "$MCP_TEST_WORKER"; then
    echo "FAIL  mcp-connector isolation: prod binds the test worker ${MCP_TEST_WORKER}"
    mcp_failed=1
  fi
  if printf '%s\n' "$mcp_prod_services" | grep -Eq -- '-test$'; then
    echo "FAIL  mcp-connector isolation: prod service binding targets a test worker:"
    printf '%s\n' "$mcp_prod_services" | grep -E -- '-test$' | sed 's/^/        /'
    mcp_failed=1
  fi
  if printf '%s\n' "$mcp_test_services" | grep -Eq -- '-prod$'; then
    echo "FAIL  mcp-connector isolation: test service binding targets a prod worker:"
    printf '%s\n' "$mcp_test_services" | grep -E -- '-prod$' | sed 's/^/        /'
    mcp_failed=1
  fi

  mcp_test_route="$(section_route_patterns "$MCP_CONFIG" "[env.test]")"
  mcp_prod_route="$(section_route_patterns "$MCP_CONFIG" "[env.prod]")"
  if [[ -n "$mcp_test_route" && "$mcp_test_route" == "$mcp_prod_route" ]]; then
    echo "FAIL  mcp-connector isolation: test and prod claim the same route ${mcp_test_route}"
    mcp_failed=1
  fi
  if [[ "$mcp_test_route" == "mcp.spineworkspace.com" || "$mcp_prod_route" == "mcp.test.spineworkspace.com" ]]; then
    echo "FAIL  mcp-connector isolation: route assigned to the other environment (test ${mcp_test_route}, prod ${mcp_prod_route})"
    mcp_failed=1
  fi

  if [[ "$mcp_failed" -ne 0 ]]; then
    failed=1
  else
    echo "OK    mcp-connector isolation (${MCP_TEST_WORKER} != ${MCP_PROD_WORKER})"
  fi
else
  echo "FAIL  mcp-connector: missing ${MCP_CONFIG}"
  failed=1
fi

# --- Context-fetch / Gateway CONTEXT_FETCH isolation ------------------------
# Platform rule: gateway-test must not bind the prod context-fetch worker.
# context-fetch [env.test] must be a distinct *-test worker with disjoint
# binding targets from [env.prod] (D1 / Spine / Pipeline / service mesh).
CF_CONFIG="services/context-fetch/wrangler.toml"
CF_PROD_WORKER="spineworkspace-context-fetch"
CF_TEST_WORKER="context-fetch-test"
GW_CONFIG="services/gateway/wrangler.toml"
if [[ -f "$CF_CONFIG" ]]; then
  cf_failed=0
  cf_test_name="$(environment_worker_name "$CF_CONFIG" test)"
  cf_prod_name="$(environment_worker_name "$CF_CONFIG" prod)"
  if [[ -z "$cf_test_name" ]]; then
    echo "FAIL  context-fetch isolation: missing [env.test] Worker name"
    cf_failed=1
  elif [[ "$cf_test_name" != *-test ]]; then
    echo "FAIL  context-fetch isolation: test Worker must end in -test (found ${cf_test_name})"
    cf_failed=1
  elif [[ "$cf_test_name" != "$CF_TEST_WORKER" ]]; then
    echo "FAIL  context-fetch isolation: expected test ${CF_TEST_WORKER} (found ${cf_test_name})"
    cf_failed=1
  fi
  if [[ -n "$cf_prod_name" && "$cf_prod_name" != "$CF_PROD_WORKER" ]]; then
    echo "FAIL  context-fetch isolation: expected prod ${CF_PROD_WORKER} (found ${cf_prod_name})"
    cf_failed=1
  fi
  if [[ -n "$cf_test_name" && -n "$cf_prod_name" && "$cf_test_name" == "$cf_prod_name" ]]; then
    echo "FAIL  context-fetch isolation: test worker and prod worker are the same"
    cf_failed=1
  fi

  cf_shared="$(comm -12 \
    <(env_binding_targets "$CF_CONFIG" test) \
    <(env_binding_targets "$CF_CONFIG" prod))"
  if [[ -n "$cf_shared" ]]; then
    echo "FAIL  context-fetch isolation: test and prod share binding targets:"
    echo "$cf_shared" | sed 's/^/        /'
    cf_failed=1
  fi

  cf_test_services="$(env_binding_targets "$CF_CONFIG" test | awk -F= '$1=="service" { print $2 }')"
  if printf '%s\n' "$cf_test_services" | grep -qx "$CF_PROD_WORKER"; then
    echo "FAIL  context-fetch isolation: test binds the prod worker ${CF_PROD_WORKER}"
    cf_failed=1
  fi
  # Reject obvious prod Spine/Pipeline names on the test worker.
  if printf '%s\n' "$cf_test_services" | grep -Eqx 'spineworkspace-spine|spineworkspace-pipeline'; then
    echo "FAIL  context-fetch isolation: test service binding targets a prod Spine/Pipeline worker:"
    printf '%s\n' "$cf_test_services" | grep -Ex 'spineworkspace-spine|spineworkspace-pipeline' | sed 's/^/        /'
    cf_failed=1
  fi

  if [[ "$cf_failed" -ne 0 ]]; then
    failed=1
  else
    echo "OK    context-fetch isolation (${CF_TEST_WORKER} != ${CF_PROD_WORKER})"
  fi
else
  echo "FAIL  context-fetch: missing ${CF_CONFIG}"
  failed=1
fi

if [[ -f "$GW_CONFIG" ]]; then
  gw_cf_failed=0
  # Extract CONTEXT_FETCH service target from each env by scanning binding pairs.
  gw_test_context_fetch="$(awk '
    /^\[\[env\.test\.services\]\]/ { in_svc=1; binding=""; next }
    /^\[\[/ { in_svc=0 }
    in_svc && $1=="binding" { gsub(/"/, "", $3); binding=$3 }
    in_svc && $1=="service" && binding=="CONTEXT_FETCH" { gsub(/"/, "", $3); print $3; exit }
  ' "$GW_CONFIG")"
  gw_prod_context_fetch="$(awk '
    /^\[\[env\.prod\.services\]\]/ { in_svc=1; binding=""; next }
    /^\[\[/ { in_svc=0 }
    in_svc && $1=="binding" { gsub(/"/, "", $3); binding=$3 }
    in_svc && $1=="service" && binding=="CONTEXT_FETCH" { gsub(/"/, "", $3); print $3; exit }
  ' "$GW_CONFIG")"

  if [[ -z "$gw_test_context_fetch" ]]; then
    echo "FAIL  gateway CONTEXT_FETCH isolation: test binding missing"
    gw_cf_failed=1
  elif [[ "$gw_test_context_fetch" == "$CF_PROD_WORKER" ]]; then
    echo "FAIL  gateway CONTEXT_FETCH isolation: test still binds prod worker ${CF_PROD_WORKER}"
    gw_cf_failed=1
  elif [[ "$gw_test_context_fetch" != *-test ]]; then
    echo "FAIL  gateway CONTEXT_FETCH isolation: test target must end in -test (found ${gw_test_context_fetch})"
    gw_cf_failed=1
  elif [[ "$gw_test_context_fetch" != "$CF_TEST_WORKER" ]]; then
    echo "FAIL  gateway CONTEXT_FETCH isolation: expected ${CF_TEST_WORKER} (found ${gw_test_context_fetch})"
    gw_cf_failed=1
  fi

  if [[ -n "$gw_prod_context_fetch" && "$gw_prod_context_fetch" != "$CF_PROD_WORKER" ]]; then
    echo "FAIL  gateway CONTEXT_FETCH isolation: prod expected ${CF_PROD_WORKER} (found ${gw_prod_context_fetch})"
    gw_cf_failed=1
  fi

  if [[ -n "$gw_test_context_fetch" && -n "$gw_prod_context_fetch" && "$gw_test_context_fetch" == "$gw_prod_context_fetch" ]]; then
    echo "FAIL  gateway CONTEXT_FETCH isolation: test and prod share the same target ${gw_test_context_fetch}"
    gw_cf_failed=1
  fi

  if [[ "$gw_cf_failed" -ne 0 ]]; then
    failed=1
  else
    echo "OK    gateway CONTEXT_FETCH isolation (test ${gw_test_context_fetch} != prod ${gw_prod_context_fetch})"
  fi
fi

for service in "${TARGET_SERVICES[@]}"; do
  config="$(service_config "$service")"
  [[ -f "$config" ]] || continue

  shared="$(comm -12 \
    <(env_binding_targets "$config" test) \
    <(env_binding_targets "$config" prod))"

  if [[ -n "$shared" ]]; then
    echo "FAIL  ${service}: test and prod share binding targets:"
    echo "$shared" | sed 's/^/        /'
    failed=1
  else
    echo "OK    ${service} test/prod binding isolation"
  fi
done

# --- Placeholder and empty binding IDs --------------------------------------
# An empty or scaffold database_id resolves to nothing at runtime. The guard
# around it then stays permanently false and the write is silently skipped.
for service in "${TARGET_SERVICES[@]}"; do
  config="$(service_config "$service")"
  [[ -f "$config" ]] || continue

  placeholders="$(grep -nE '^[[:space:]]*(database_id|id)[[:space:]]*=[[:space:]]*(""|"YOUR_.*"|"<.*>"|"CHANGE_ME"|"TODO.*")' "$config" || true)"
  if [[ -n "$placeholders" ]]; then
    echo "FAIL  ${service}: placeholder or empty binding ID:"
    echo "$placeholders" | sed 's/^/        /'
    failed=1
  else
    echo "OK    ${service} no placeholder binding IDs"
  fi
done

# --- Published manifest contract --------------------------------------------
# The one Spine Network listing matches the currently ratified 29-tool MCP server surface; no internal tools.
MANIFEST="marketplace/apps/iw-spine-network.json"
if [[ -f "$MANIFEST" ]]; then
  if node -e '
    const m = require("./marketplace/apps/iw-spine-network.json");
    const errors = [];
    if (!Array.isArray(m.tools) || m.tools.length !== 29) {
      errors.push(`tools array must hold exactly 29 entries (found ${
        Array.isArray(m.tools) ? m.tools.length : "none"})`);
    }
    const claimed = /(\d+)-tool/.exec(m.description || "");
    if (claimed && claimed[1] !== "29") {
      errors.push(`description advertises ${claimed[1]} tools; the contract is 29`);
    }
    const server = require("./services/mcp-connector/tool-manifest.json");
    const listed = m.tools.map((name) => name.replace(/^spineworkspace\./, ""));
    const canonical = server.tools.map((tool) => tool.name);
    if (listed.length !== new Set(listed).size || listed.join(",") !== canonical.join(",")) {
      errors.push("marketplace tools must equal the canonical MCP server tool names and order");
    }
    if (m.name !== "Spine Network") errors.push("public listing must use Spine Network");
    const internal = /mcp-pool|mcp_pool|spineworkspace-(spine|live|pipeline|gateway)\b/;
    if (internal.test(JSON.stringify(m.ownership || {}))) {
      errors.push("ownership names an internal service; public manifests must not leak topology");
    }
    if (errors.length) { errors.forEach((e) => console.error("        " + e)); process.exit(1); }
  '; then
    echo "OK    published manifest contract"
  else
    echo "FAIL  ${MANIFEST}: manifest contract violations above"
    failed=1
  fi
else
  echo "FAIL  missing ${MANIFEST}"
  failed=1
fi

if [[ "$failed" -ne 0 ]]; then
  echo
  echo "Release surface validation failed. Do not deploy this target." >&2
  exit 1
fi

echo
echo "Release surface validation passed."
