#!/bin/bash
# smoke-test.sh — basic smoke test against a deployed dev environment.
# Checks that the ALB responds and key routes return 200.
#
# Usage: bash scripts/aws/smoke-test.sh [base-url]
# Default base URL: https://dev.spineworkspace.com
set -euo pipefail

BASE_URL="${1:-https://dev.spineworkspace.com}"
FAIL=0

check_route() {
  local path="$1"
  local expected="${2:-200}"
  local url="${BASE_URL}${path}"
  local status

  status=$(curl -s -o /dev/null -w "%{http_code}" -L --max-time 10 "$url" || echo "000")

  if [ "$status" -ge 200 ] && [ "$status" -lt 400 ]; then
    echo "  PASS  $path  ($status)"
  else
    echo "  FAIL  $path  (got $status, expected ${expected})"
    FAIL=1
  fi
}

echo "=== Smoke test: ${BASE_URL} ==="
echo ""

check_route "/"
check_route "/home"
check_route "/my-work"
check_route "/inbox"
check_route "/approvals"
check_route "/personal/notes"
check_route "/favorites"
check_route "/recent-work"

echo ""
if [ "$FAIL" -eq 0 ]; then
  echo "All routes passed."
else
  echo "Some routes failed. Check ALB and ECS service status."
  exit 1
fi
