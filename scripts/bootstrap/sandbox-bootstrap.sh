#!/usr/bin/env bash
# =============================================================================
# sandbox-bootstrap.sh — one idempotent command to recover the local runtime.
#
# A v0 sandbox restart re-clones the repo and wipes every gitignored artifact:
# package dist/ builds, services/*/.dev.vars and the shared D1 state in /tmp.
# Running this after any restart restores the full 12-service mesh:
#
#   1. git hygiene   — disable background gc/maintenance on the partial clone
#                      (a detached git child can hold tool output pipes open)
#   2. packages      — build workspace packages only when dist/ is missing,
#                      with bounded concurrency and heap to avoid memory spikes
#   3. database      — apply migrations + Customer Zero seed when the shared
#                      state has no marker for this source SHA
#   4. mesh          — start services in small batches (not all 12 at once)
#   5. receipt       — write health status to $IW_LOG_DIR/bootstrap-receipt.txt
#
# Usage: scripts/bootstrap/sandbox-bootstrap.sh [--force-build] [--force-migrate]
# =============================================================================
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
export IW_LOCAL_STATE="${IW_LOCAL_STATE:-/tmp/iw-local-state}"
export IW_LOG_DIR="${IW_LOG_DIR:-/tmp/iw-mesh-logs}"
BATCH_SIZE="${IW_MESH_BATCH:-3}"
mkdir -p "$IW_LOCAL_STATE" "$IW_LOG_DIR"

FORCE_BUILD=0; FORCE_MIGRATE=0
for arg in "$@"; do
  case "$arg" in
    --force-build) FORCE_BUILD=1 ;;
    --force-migrate) FORCE_MIGRATE=1 ;;
  esac
done

SHA="$(git rev-parse --short HEAD 2>/dev/null || echo unknown)"
echo "== sandbox bootstrap @ $SHA =="

echo "-- [1/5] git hygiene"
git config gc.auto 0
git config maintenance.auto false
git config fetch.writeCommitGraph false

echo "-- [2/5] workspace packages"
if [ ! -d node_modules ]; then
  pnpm install --frozen-lockfile || { echo "✗ pnpm install failed"; exit 1; }
fi
missing=0
for pkg in packages/*/; do
  [ -f "$pkg/package.json" ] || continue
  grep -q '"build"' "$pkg/package.json" || continue
  [ -d "$pkg/dist" ] || { missing=1; break; }
done
if [ "$missing" = 1 ] || [ "$FORCE_BUILD" = 1 ]; then
  NODE_OPTIONS="--max-old-space-size=3072" \
    pnpm exec turbo run build --filter='./packages/*' --concurrency=2 \
    > "$IW_LOG_DIR/packages-build.log" 2>&1 \
    || { echo "✗ package build failed (see $IW_LOG_DIR/packages-build.log)"; tail -20 "$IW_LOG_DIR/packages-build.log"; exit 1; }
  echo "✓ packages built"
else
  echo "✓ package dist/ present — skipping build"
fi

echo "-- [3/5] database"
MARKER="$IW_LOCAL_STATE/.migrated-$SHA"
if [ ! -f "$MARKER" ] || [ "$FORCE_MIGRATE" = 1 ]; then
  bash scripts/bootstrap/local-dev-mesh.sh migrate | tee "$IW_LOG_DIR/migrate.log"
  grep -q "ok seed customer-zero" "$IW_LOG_DIR/migrate.log" \
    || { echo "✗ seed did not confirm (see $IW_LOG_DIR/migrate.log)"; exit 1; }
  touch "$MARKER"
else
  echo "✓ shared D1 state already migrated for $SHA"
fi

echo "-- [4/5] mesh (batches of $BATCH_SIZE)"
mapfile -t NAMES < <(grep -oE '^\s+"[a-z-]+:[0-9]+:' scripts/bootstrap/local-dev-mesh.sh | sed -E 's/^\s+"([a-z-]+):.*/\1/')
fail=0
for ((i = 0; i < ${#NAMES[@]}; i += BATCH_SIZE)); do
  batch=("${NAMES[@]:i:BATCH_SIZE}")
  echo "   batch: ${batch[*]}"
  bash scripts/bootstrap/local-dev-mesh.sh up "${batch[@]}" || fail=1
done

echo "-- [5/5] receipt"
{
  echo "sha=$SHA"
  echo "time=$(date -u +%FT%TZ)"
  bash scripts/bootstrap/local-dev-mesh.sh status
} | tee "$IW_LOG_DIR/bootstrap-receipt.txt"

down=$(grep -c "down" "$IW_LOG_DIR/bootstrap-receipt.txt" || true)
if [ "$fail" = 0 ] && [ "$down" = 0 ]; then
  echo "== READY: all services up =="
  exit 0
fi
echo "== DEGRADED: $down service(s) down — see $IW_LOG_DIR/*.log =="
exit 1
