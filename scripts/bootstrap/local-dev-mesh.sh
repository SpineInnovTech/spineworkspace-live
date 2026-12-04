#!/usr/bin/env bash
# =============================================================================
# local-dev-mesh.sh — F-V04 repair: ONE shared local wrangler state.
#
# Finding F-V04 (P1, live Phase D): each service kept its own
# `.wrangler/state` D1 directory, physically splitting the "one Spine" across
# services — gateway and pipeline saw different databases for the same
# database id. The mesh below starts every service with
# `--persist-to $IW_LOCAL_STATE` so all workers share one D1/KV state dir.
#
# Usage:
#   scripts/bootstrap/local-dev-mesh.sh up [svc ...]   # start all (or listed) services
#   scripts/bootstrap/local-dev-mesh.sh down           # stop the mesh
#   scripts/bootstrap/local-dev-mesh.sh status         # health per service
#   scripts/bootstrap/local-dev-mesh.sh migrate        # apply the D1 migration set to
#                                            # the shared state once
#
# Environment:
#   IW_LOCAL_STATE  state dir (default /tmp/iw-local-state)
#   IW_LOG_DIR      log dir    (default /tmp/iw-mesh-logs)
#
# Required per-service config fixes this script relies on (all applied):
#   - explicit `--config ./wrangler.toml` (a root wrangler.jsonc hijacks
#     discovery otherwise — finding F-V01)
#   - .dev.vars per service for local secrets (SERVICE_SECRET,
#     APPROVAL_SIGNING_SECRET, GATEWAY_CONNECTOR_AUTH_SECRET,
#     MCP_CONNECTOR_API_KEY, SCHEMA_AI_INTERNAL_TOKEN, OAUTH_HS256_SECRET);
#     local-only values, never used by a deployed Worker
# =============================================================================
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
IW_LOCAL_STATE="${IW_LOCAL_STATE:-/tmp/iw-local-state}"
IW_LOG_DIR="${IW_LOG_DIR:-/tmp/iw-mesh-logs}"
mkdir -p "$IW_LOCAL_STATE" "$IW_LOG_DIR"

# name:port:dir — order matters only for readability; all start in parallel.
SERVICES=(
  "gateway:8786:services/gateway"
  "govern:8801:services/govern"
  "hermes:8802:services/hermes"
  "mcp-connector:8792:services/mcp-connector"
  "pipeline:8794:services/pipeline"
  "normalizer:8793:services/normalizer"
  "continuity:8806:services/continuity"
  "twin-orchestrator:8810:services/twin-orchestrator"
  "loader:8791:services/loader"
  "tenants:8811:services/tenants"
  "schema-ai:8812:services/schema-ai"
  "context-fetch:8813:services/context-fetch"
)

# Pipeline needs DATABASE_URL neutralized locally: the secrets-store binding
# resolves to a Fetcher stub in local dev and the Neon/Supabase URL is
# unreachable from workerd (finding F-V09). D1-primary is the local path.
PIPELINE_VARS="--var DATABASE_URL:"

# Hyperdrive (gateway + pipeline) refuses to boot locally without a local
# Postgres connection string. No Postgres exists in this sandbox, so provide a
# syntactically valid placeholder: the workers boot and D1 remains the local
# system of record. Hyperdrive-backed queries are NOT exercisable locally and
# are recorded as an unresolved blocker in the runtime report.
export CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE="${CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE:-postgres://postgres:postgres@127.0.0.1:5432/postgres}"

# .dev.vars is gitignored, so a fresh clone or sandbox restart loses it and
# services silently boot degraded (hermes reported missing SERVICE_SECRET).
# Provision local-only values when absent; never overwrite a developer's file.
# ENVIRONMENT is deliberately not set so wrangler.toml [vars] keep parity.
ensure_dev_vars() {
  local dir="$1" file="$ROOT/$1/.dev.vars"
  [ -f "$file" ] && return 0
  cat > "$file" <<'VARS'
SERVICE_SECRET=local-dev-service-secret
APPROVAL_SIGNING_SECRET=local-dev-approval-secret
GATEWAY_CONNECTOR_AUTH_SECRET=local-dev-connector-secret
MCP_CONNECTOR_API_KEY=local-dev-mcp-key
SCHEMA_AI_INTERNAL_TOKEN=local-dev-schema-ai-token
OAUTH_HS256_SECRET=local-dev-oauth-hs256-secret-not-for-any-deployed-worker
VARS
  echo "  provisioned $dir/.dev.vars (local-only secrets)"
}

start_one() {
  local name="$1" port="$2" dir="$3"
  ensure_dev_vars "$dir"
  if lsof -tiTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "↺ $name already listening on $port"
    return 0
  fi
  local extra=""
  [ "$name" = "pipeline" ] && extra="$PIPELINE_VARS"
  nohup bash -c "cd '$ROOT/$dir' && exec npx wrangler dev --port '$port' --inspector-port=0 --local --config ./wrangler.toml --persist-to '$IW_LOCAL_STATE' $extra" \
    > "$IW_LOG_DIR/$name.log" 2>&1 &
  disown 2>/dev/null || true
  echo "▶ $name → :$port (log: $IW_LOG_DIR/$name.log)"
}

wait_ready() {
  local name="$1" port="$2"
  for _ in $(seq 1 60); do
    if grep -q "Ready on" "$IW_LOG_DIR/$name.log" 2>/dev/null; then
      echo "✓ $name ready"
      return 0
    fi
    if grep -qE "✘ \[ERROR\]" "$IW_LOG_DIR/$name.log" 2>/dev/null; then
      echo "✗ $name failed:"; grep -m1 "✘ \[ERROR\]" "$IW_LOG_DIR/$name.log"
      return 1
    fi
    sleep 1
  done
  echo "… $name not ready after 60s (check $IW_LOG_DIR/$name.log)"
  return 1
}

cmd="${1:-up}"
case "$cmd" in
  up)
    if [ $# -gt 1 ]; then
      for want in "${@:2}"; do
        for s in "${SERVICES[@]}"; do
          IFS=: read -r name port dir <<<"$s"
          [ "$name" = "$want" ] && start_one "$name" "$port" "$dir"
        done
      done
    else
      for s in "${SERVICES[@]}"; do
        IFS=: read -r name port dir <<<"$s"
        start_one "$name" "$port" "$dir"
      done
    fi
    echo "--- waiting for readiness ---"
    fail=0
    for s in "${SERVICES[@]}"; do
      IFS=: read -r name port dir <<<"$s"
      # Only wait for services we actually started (log file exists)
      [ -f "$IW_LOG_DIR/$name.log" ] || continue
      wait_ready "$name" "$port" || fail=1
    done
    exit $fail
    ;;
  down)
    for s in "${SERVICES[@]}"; do
      IFS=: read -r name port dir <<<"$s"
      pids=$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null)
      [ -n "$pids" ] && kill $pids 2>/dev/null && echo "■ stopped $name (: $port)"
    done
    sleep 1
    ;;
  status)
    for s in "${SERVICES[@]}"; do
      IFS=: read -r name port dir <<<"$s"
      if lsof -tiTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
        health=$(curl -s -m 3 "http://127.0.0.1:$port/health" 2>/dev/null | head -c 120)
        echo "✓ $name :$port  $health"
      else
        echo "✗ $name :$port  down"
      fi
    done
    ;;
  migrate)
    echo "Applying D1 migration set to shared state $IW_LOCAL_STATE ..."
    # Report each file honestly. A pipe into `grep -q` under pipefail takes
    # wrangler's exit status, so a failed file used to print "ok". A file can
    # still fail on a re-run (objects that already exist); the line says so.
    migrate_failures=0
    run_d1() { # database, config, file, label
      local out
      if out="$(npx wrangler d1 execute "$1" --local --persist-to "$IW_LOCAL_STATE" -c "$2" --file="$3" 2>&1)" \
         && ! grep -q "✘" <<<"$out"; then
        echo "  ok $4"
      else
        echo "  FAILED $4: $(grep -m1 -o 'ERROR.*' <<<"$out" | sed -E 's/\x1b\[[0-9;]*m//g' | cut -c1-160)"
        migrate_failures=$((migrate_failures + 1))
      fi
    }
    apply() { run_d1 spineworkspace-spine-cache "$2" "$1" "$1"; } # file, config
    apply sql-migrations/d1/0001_unified_schema.sql          services/gateway/wrangler.toml
    apply sql-migrations/d1/016_gateway_auth_tables.sql      services/gateway/wrangler.toml
    apply sql-migrations/080_canonical_spine_entities.sql    services/gateway/wrangler.toml
    apply services/pipeline/migrations/0003_entity_spine.sql services/pipeline/wrangler.toml
    apply services/pipeline/migrations/0013_domain_data_tenant_id.sql services/pipeline/wrangler.toml
    apply services/pipeline/migrations/0014_org_memory_continuity_contract.sql services/pipeline/wrangler.toml
    apply services/mcp-connector/migrations/0008_agent_registry_tenant_columns.sql services/mcp-connector/wrangler.toml
    apply services/intelligence/migrations/d1_memory.sql     services/continuity/wrangler.toml
    apply sql-migrations/d1/013_capability_fabric_authority.sql services/gateway/wrangler.toml
    apply sql-migrations/d1/017_tenant_connections_single_home.sql services/gateway/wrangler.toml
    apply sql-migrations/d1/022_template_instances.sql        services/gateway/wrangler.toml
    # Tenants chain shares the gateway D1 id (tenants is embedded in Gateway
    # v3.6); 0012_workspace_activations is the activation-persistence gate.
    apply services/tenants/migrations/0001_init_tenants.sql   services/gateway/wrangler.toml
    apply services/tenants/migrations/0002_tenant_spine_config.sql services/gateway/wrangler.toml
    apply services/tenants/migrations/0003_spine_entities.sql services/gateway/wrangler.toml
    apply services/tenants/migrations/0004_customer_zero.sql  services/gateway/wrangler.toml
    apply services/tenants/migrations/0005_spine_schema_dimensions.sql services/gateway/wrangler.toml
    apply services/tenants/migrations/0006_connectors.sql     services/gateway/wrangler.toml
    apply services/tenants/migrations/0008_rbac_tables.sql    services/gateway/wrangler.toml
    apply services/tenants/migrations/0009_tenant_integrations.sql services/gateway/wrangler.toml
    apply services/tenants/migrations/0010_tenant_spine_config_align_v1.sql services/gateway/wrangler.toml
    # Local shape only: tenant_users here comes from d1/0001_unified_schema,
    # which has no avatar_url; 0011 copies that column from the tenants-service
    # shape. Add it when missing so 0011 (principal membership) applies.
    npx wrangler d1 execute spineworkspace-spine-cache --local --persist-to "$IW_LOCAL_STATE" \
      -c services/gateway/wrangler.toml --command "SELECT name FROM pragma_table_info('tenant_users')" 2>/dev/null \
      | grep -q '"avatar_url"' || npx wrangler d1 execute spineworkspace-spine-cache --local \
      --persist-to "$IW_LOCAL_STATE" -c services/gateway/wrangler.toml \
      --command "ALTER TABLE tenant_users ADD COLUMN avatar_url TEXT" >/dev/null 2>&1
    apply services/tenants/migrations/0011_tenant_users_principal_membership.sql services/gateway/wrangler.toml
    apply services/tenants/migrations/0012_workspace_activations.sql services/gateway/wrangler.toml
    # Schema AI keeps its own D1 (SCHEMA_DB): the AI entity projection and the
    # versioned workspace schemas behind the Gateway's /api/v1/onboarding/schema.
    apply_schema_ai() { run_d1 spineworkspace-schema-ai services/schema-ai/wrangler.toml "$1" "$1"; }
    apply_schema_ai services/schema-ai/migrations/0003_ai_entity_projection.sql
    apply_schema_ai services/schema-ai/migrations/0004_schema_versions.sql
    # 080's partial index needs the WHERE clause stripped for D1 batch mode (F-V08)
    python3 - <<'EOF'
src = "sql-migrations/080_canonical_spine_entities.sql"
fixed = open(src).read().replace("\n    WHERE valid_until IS NULL;", ";")
open("/tmp/080_fixed.sql", "w").write(fixed)
EOF
    run_d1 spineworkspace-spine-cache services/gateway/wrangler.toml /tmp/080_fixed.sql 080-fixed
    # Seed Customer Zero tenant + test user (password hash = sha256("TestPass123!" + "iw-salt-2026"))
    npx wrangler d1 execute spineworkspace-spine-cache --local \
      --persist-to "$IW_LOCAL_STATE" -c services/gateway/wrangler.toml --command "
      INSERT OR IGNORE INTO tenants (id, name, slug, plan, status, settings, metadata)
        VALUES ('tenant-iw-customer-zero','SpineWorkspace (Customer Zero)','iw-customer-zero','enterprise','active','{}','{}');
      INSERT OR IGNORE INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, department, plan, metadata)
        VALUES ('user-cz-test-c0','tenant-iw-customer-zero','user-cz-test-c0','test+c0@spineworkspace.com','test-c0','admin','active','platform','enterprise',
          '{\"password_hash\":\"03c20cd61727d4b3b904ebe3c69cf18f13017df72523653901cfa6d67fde0b39\"}');
      SELECT 'seeded' AS s;" 2>&1 | grep -q '"s"' && echo "  ok seed customer-zero"
    if (( migrate_failures > 0 )); then
      echo "done, with $migrate_failures file(s) not applied (on a re-run, files whose objects already exist fail here)."
    else
      echo "done."
    fi
    ;;
  *)
    echo "usage: $0 {up [svc...]|down|status|migrate}"
    exit 1
    ;;
esac
