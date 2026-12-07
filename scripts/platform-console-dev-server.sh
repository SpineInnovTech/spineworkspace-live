#!/usr/bin/env bash
# Start Platform Console on :3002 for local/mock proofs (Cloud Agent + Playwright webServer).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export IW_GATEWAY_URL="${IW_GATEWAY_URL:-http://127.0.0.1:8786}"
export GATEWAY_URL="${GATEWAY_URL:-$IW_GATEWAY_URL}"
export NEXT_PUBLIC_IW_API_URL="${NEXT_PUBLIC_IW_API_URL:-$IW_GATEWAY_URL}"
export NEXT_PUBLIC_GATEWAY_URL="${NEXT_PUBLIC_GATEWAY_URL:-$IW_GATEWAY_URL}"
export MOCK_GATEWAY_CONSOLE_JWT="${MOCK_GATEWAY_CONSOLE_JWT:-1}"
export IW_ONBOARDING_SECRET="${IW_ONBOARDING_SECRET:-console-dev-session-secret-32chars-min}"
export PLATFORM_CONSOLE_LOCAL_FIXTURE="${PLATFORM_CONSOLE_LOCAL_FIXTURE:-1}"
export PLATFORM_CONSOLE_FIXTURE_SECRET="${PLATFORM_CONSOLE_FIXTURE_SECRET:-console-dev-fixture-secret-32chars-min}"
export NEON_AUTH_URL="${NEON_AUTH_URL:-https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth}"
export NEXT_PUBLIC_NEON_AUTH_URL="${NEXT_PUBLIC_NEON_AUTH_URL:-$NEON_AUTH_URL}"

export IW_MOCK_GATEWAY_FORCE_RESTART="${IW_MOCK_GATEWAY_FORCE_RESTART:-${PLATFORM_CONSOLE_LOCAL_FIXTURE:+1}}"
bash "$ROOT/.cursor/cloud-agent-start.sh"

cd "$ROOT/apps/platform"
export PATH="${HOME}/.local/share/pnpm:${PATH}"

# Next.js 16.4 may exit once after the security upgrade nudge; the second start keeps serving.
pnpm exec next dev --webpack -p 3002 -H 127.0.0.1 </dev/null || true
exec pnpm exec next dev --webpack -p 3002 -H 127.0.0.1
