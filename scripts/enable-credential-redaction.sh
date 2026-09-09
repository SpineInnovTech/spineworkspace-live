#!/bin/bash
# Enable credential redaction in OmniRoute (INV-07)
#
# This script enables credential redaction so that full request payloads
# are redacted before being persisted to the call-log artifact store.
#
# Usage: bash scripts/enable-credential-redaction.sh

set -e

OMNIROUTE_BASE_URL="${OMNIROUTE_BASE_URL:-http://127.0.0.1:20128}"

echo "=== Enabling credential redaction in OmniRoute ==="
echo "Base URL: $OMNIROUTE_BASE_URL"

# Check if OmniRoute is reachable
echo ""
echo "Step 1: Checking OmniRoute health..."
HEALTH=$(curl -s "$OMNIROUTE_BASE_URL/api/health/ping" 2>&1)
if [ $? -ne 0 ]; then
  echo "❌ OmniRoute is not reachable at $OMNIROUTE_BASE_URL"
  echo "Please ensure OmniRoute is running and try again."
  exit 1
fi
echo "✅ OmniRoute is reachable"

# Get current settings
echo ""
echo "Step 2: Current settings..."
curl -s "$OMNIROUTE_BASE_URL/api/settings" | jq . 2>/dev/null || curl -s "$OMNIROUTE_BASE_URL/api/settings"

# Enable credential redaction
echo ""
echo "Step 3: Enabling credential redaction..."
RESULT=$(curl -s -X PATCH "$OMNIROUTE_BASE_URL/api/settings" \
  -H "Content-Type: application/json" \
  -d '{"credentialRedactionEnabled": true}' 2>&1)

echo "$RESULT" | jq . 2>/dev/null || echo "$RESULT"

# Verify
echo ""
echo "Step 4: Verifying..."
SETTINGS=$(curl -s "$OMNIROUTE_BASE_URL/api/settings" 2>&1)
REDACTION_ENABLED=$(echo "$SETTINGS" | jq -r '.credentialRedactionEnabled' 2>/dev/null || echo "unknown")

if [ "$REDACTION_ENABLED" = "true" ]; then
  echo "✅ Credential redaction is ENABLED"
else
  echo "⚠️  Credential redaction status: $REDACTION_ENABLED"
  echo "You may need to enable it manually in the OmniRoute configuration."
fi

echo ""
echo "=== Done ==="
