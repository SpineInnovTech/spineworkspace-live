#!/usr/bin/env bash
# Verify deployment health.
# Usage: ./scripts/smoke/verify-deployment.sh [BASE_URL]
# Default BASE_URL: https://gateway.spineworkspace.com
# When gateway is unreachable, non-strict runs report the failure without blocking local work.
# Set STRICT=1 to exit 1 on health failure (e.g. in CI after deploy).

set -e
BASE_URL="${1:-https://gateway.spineworkspace.com}"
STRICT="${STRICT:-0}"
FAILED=0

echo "════════════════════════════════════════"
echo " SpineWorkspace Deployment Verification"
echo " Base URL: $BASE_URL"
echo "════════════════════════════════════════"

# Health checks (optional exit: if gateway unreachable, warn and continue when SKIP_HEALTH=1)
SERVICES=(
  "$BASE_URL/health"
)
for url in "${SERVICES[@]}"; do
  echo -n "Checking $url ... "
  if curl -sf --max-time 15 "$url" > /dev/null 2>&1; then
    echo "✅"
  else
    echo "❌ FAILED (timeout or unreachable)"
    FAILED=1
  fi
done

if [ "$FAILED" = "1" ] && [ "$STRICT" = "1" ]; then
  echo ""
  echo "Tip: Run without STRICT=1 to report health without blocking when gateway is not deployed."
  exit 1
fi

echo ""
echo "════════════════════════════════════════"
echo " Verification complete"
echo "════════════════════════════════════════"
