#!/usr/bin/env bash
# Verify deployment — health checks + L2 KV read
# Usage: ./scripts/verify-deployment.sh [BASE_URL]
# Default BASE_URL: https://gateway.integratewise.ai

set -e
BASE_URL="${1:-https://gateway.integratewise.ai}"

echo "════════════════════════════════════════"
echo " IntegrateWise Deployment Verification"
echo " Base URL: $BASE_URL"
echo "════════════════════════════════════════"

# Health checks
SERVICES=(
  "$BASE_URL/health"
  "$BASE_URL/api/v1/l2/health"
)
for url in "${SERVICES[@]}"; do
  echo -n "Checking $url ... "
  if curl -sf --max-time 10 "$url" > /dev/null 2>&1; then
    echo "✅"
  else
    echo "❌ FAILED"
    exit 1
  fi
done

# L2 insights (KV-backed when namespace configured)
echo -n "L2 insights (test-user, personal-today) ... "
RESP=$(curl -sf --max-time 10 "$BASE_URL/api/v1/l2/insights?viewId=personal-today&userId=test-user" 2>/dev/null || echo "[]")
if echo "$RESP" | grep -q '"id"'; then
  echo "✅ (data returned)"
else
  echo "⚠️  (empty or demo — KV may not be populated)"
fi

# L2 recommendations
echo -n "L2 recommendations (test-user, personal-today) ... "
RESP=$(curl -sf --max-time 10 "$BASE_URL/api/v1/l2/recommendations?viewId=personal-today&userId=test-user" 2>/dev/null || echo "[]")
if echo "$RESP" | grep -q '"id"'; then
  echo "✅ (data returned)"
else
  echo "⚠️  (empty or demo)"
fi

echo ""
echo "════════════════════════════════════════"
echo " Verification complete"
echo "════════════════════════════════════════"
