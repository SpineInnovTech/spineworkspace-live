#!/bin/bash
# Dependency Security Audit Script
#
# This script:
# 1. Runs pnpm audit to get vulnerability summary
# 2. Identifies direct vs transitive dependencies
# 3. Prioritizes exploitable runtime paths
# 4. Generates a report
#
# Usage: bash scripts/maintenance/dependency-audit.sh

set -e

echo "=== Dependency Security Audit ==="
echo "Date: $(date)"
echo "Commit: $(git rev-parse --short HEAD)"
echo ""

# Step 1: Run pnpm audit
echo "Step 1: Running pnpm audit..."
AUDIT_OUTPUT=$(pnpm audit 2>&1)
echo "$AUDIT_OUTPUT" | tail -5

# Step 2: Count vulnerabilities by severity
echo ""
echo "Step 2: Vulnerability summary..."
CRITICAL=$(echo "$AUDIT_OUTPUT" | grep -c "critical" || true)
HIGH=$(echo "$AUDIT_OUTPUT" | grep -c "high" || true)
MODERATE=$(echo "$AUDIT_OUTPUT" | grep -c "moderate" || true)
LOW=$(echo "$AUDIT_OUTPUT" | grep -c "low" || true)

echo "  Critical: $CRITICAL"
echo "  High: $HIGH"
echo "  Moderate: $MODERATE"
echo "  Low: $LOW"

# Step 3: List critical vulnerabilities
echo ""
echo "Step 3: Critical vulnerabilities..."
echo "$AUDIT_OUTPUT" | grep -B1 "critical" | grep "│" | grep -v "critical" | head -10

# Step 4: Check for direct dependencies with vulnerabilities
echo ""
echo "Step 4: Direct dependencies with vulnerabilities..."
echo "Checking package.json files for direct vulnerable dependencies..."

# Check root package.json
echo ""
echo "Root package.json:"
cat package.json | jq -r '.dependencies // {} | keys[]' 2>/dev/null | while read dep; do
  if echo "$AUDIT_OUTPUT" | grep -q "$dep"; then
    echo "  ⚠️  $dep"
  fi
done

# Step 5: Check for runtime-exploitable paths
echo ""
echo "Step 5: Runtime-exploitable paths..."
echo "Looking for vulnerable packages in production dependencies..."

# Check services directory
for service in services/*/package.json; do
  if [ -f "$service" ]; then
    SERVICE_NAME=$(basename $(dirname "$service"))
    VULN_DEPS=$(cat "$service" | jq -r '.dependencies // {} | keys[]' 2>/dev/null | while read dep; do
      if echo "$AUDIT_OUTPUT" | grep -q "$dep"; then
        echo "$dep"
      fi
    done)
    if [ -n "$VULN_DEPS" ]; then
      echo ""
      echo "  $SERVICE_NAME:"
      echo "$VULN_DEPS" | while read dep; do
        echo "    ⚠️  $dep"
      done
    fi
  fi
done

# Step 6: Generate recommendations
echo ""
echo "Step 6: Recommendations..."
echo ""
echo "Priority actions:"
echo "1. Update Next.js to latest stable version (multiple RCE vulnerabilities)"
echo "2. Update protobufjs to fix arbitrary code execution"
echo "3. Update shell-quote to fix newline escaping"
echo "4. Update node-tar to fix decompression DoS"
echo "5. Update Vitest to fix UI server file access"
echo ""
echo "For transitive dependencies:"
echo "- Run 'pnpm update' to update direct dependencies"
echo "- Run 'pnpm why <package>' to understand dependency chains"
echo "- Consider using 'pnpm.overrides' in package.json for critical fixes"
echo ""

# Step 7: Save report
REPORT_FILE="dependency-audit-$(date +%Y%m%d-%H%M%S).txt"
{
  echo "Dependency Security Audit Report"
  echo "================================"
  echo "Date: $(date)"
  echo "Commit: $(git rev-parse --short HEAD)"
  echo ""
  echo "Vulnerability Summary:"
  echo "  Critical: $CRITICAL"
  echo "  High: $HIGH"
  echo "  Moderate: $MODERATE"
  echo "  Low: $LOW"
  echo ""
  echo "Full audit output:"
  echo "$AUDIT_OUTPUT"
} > "$REPORT_FILE"

echo "Report saved to: $REPORT_FILE"
echo ""
echo "=== Done ==="
