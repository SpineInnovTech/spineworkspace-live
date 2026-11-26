#!/usr/bin/env bash
# Verify the MCP Pool's service bindings for a given environment.
#
# The Pool is an INTERNAL control-plane Worker: it has no public route, so it
# cannot be health-checked over HTTP like the Gateway. What matters for the Pool
# is that every required service binding is actually attached in the target
# environment — the exact configuration that silently drifted before, leaving a
# "healthy but empty" Pool (total: 0) because bindings were absent.
#
# This gate resolves the Pool's binding set from its wrangler.toml via a Wrangler
# dry-run (no publish) and asserts that every REQUIRED binding is present and
# points at an environment-appropriate target. Run it after `release:deploy`.
#
# Usage:  scripts/smoke/verify-mcp-pool.sh <dev|test|prod>
# Exit 0 = all required bindings attached; non-zero = missing/misrouted binding.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CONFIG="$ROOT_DIR/services/mcp-pool/wrangler.toml"

ENVIRONMENT="${1:-}"
case "$ENVIRONMENT" in
  dev | test | prod) ;;
  *)
    echo "Usage: scripts/smoke/verify-mcp-pool.sh <dev|test|prod>" >&2
    exit 2
    ;;
esac

# Every environment must expose these four control-plane bindings. CONTINUITY is
# additionally required in test/prod (the 3 memory/session/tool registrations
# depend on it) but is intentionally optional in dev workers.
REQUIRED_BINDINGS=(PROVIDER_MANAGEMENT INTEGRATION_MANAGEMENT TASK_MANAGEMENT SPINE)
if [[ "$ENVIRONMENT" == "test" || "$ENVIRONMENT" == "prod" ]]; then
  REQUIRED_BINDINGS+=(CONTINUITY)
fi

echo "════════════════════════════════════════"
echo " MCP Pool Binding Verification"
echo " Environment: $ENVIRONMENT"
echo "════════════════════════════════════════"

# Resolve the attached bindings by asking Wrangler to plan the deploy. The
# dry-run prints one line per binding: "env.NAME (target)  Worker". We never
# publish here.
DRY_LOG="$(mktemp "${TMPDIR:-/tmp}/mcp-pool-verify.XXXXXX")"
trap 'rm -f "$DRY_LOG"' EXIT

if ! (cd "$ROOT_DIR/services/mcp-pool" \
  && CLOUDFLARE_API_TOKEN="" npx wrangler deploy -c wrangler.toml --env "$ENVIRONMENT" \
    --dry-run --keep-vars) >"$DRY_LOG" 2>&1; then
  echo "❌ Wrangler dry-run failed; cannot resolve bindings:" >&2
  cat "$DRY_LOG" >&2
  exit 1
fi

failed=0
for binding in "${REQUIRED_BINDINGS[@]}"; do
  # Match a line like: env.SPINE (spineworkspace-spine-test)  Worker
  line="$(grep -E "env\.${binding} \(" "$DRY_LOG" || true)"
  if [[ -z "$line" ]]; then
    echo "❌ MISSING binding: ${binding}"
    failed=1
    continue
  fi

  target="$(echo "$line" | sed -E 's/.*\(([^)]+)\).*/\1/')"

  # Non-production must never bind a production target.
  if [[ "$ENVIRONMENT" != "prod" && "$target" == *-prod ]]; then
    echo "❌ ${binding} -> ${target} (non-prod env must not bind a -prod target)"
    failed=1
    continue
  fi

  echo "✅ ${binding} -> ${target}"
done

echo ""
if [[ "$failed" -ne 0 ]]; then
  echo "MCP Pool binding verification FAILED for ${ENVIRONMENT}." >&2
  echo "A missing binding yields a healthy-but-empty Pool (total: 0) at runtime." >&2
  exit 1
fi

echo "MCP Pool binding verification passed for ${ENVIRONMENT}."
