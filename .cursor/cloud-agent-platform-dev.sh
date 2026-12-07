#!/usr/bin/env bash
# Platform Console dev on :3002 with mock Gateway Console upstreams (Govern + connections).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export IW_GATEWAY_URL="${IW_GATEWAY_URL:-http://127.0.0.1:8786}"
export GATEWAY_URL="${GATEWAY_URL:-$IW_GATEWAY_URL}"
export NEXT_PUBLIC_IW_API_URL="${NEXT_PUBLIC_IW_API_URL:-$IW_GATEWAY_URL}"
export NEXT_PUBLIC_GATEWAY_URL="${NEXT_PUBLIC_GATEWAY_URL:-$IW_GATEWAY_URL}"
export MOCK_GATEWAY_CONSOLE_JWT="${MOCK_GATEWAY_CONSOLE_JWT:-1}"
export IW_ONBOARDING_SECRET="${IW_ONBOARDING_SECRET:-console-dev-session-secret-32chars-min}"
export PLATFORM_CONSOLE_LOCAL_FIXTURE="${PLATFORM_CONSOLE_LOCAL_FIXTURE:-1}"
# Issuer base must be https for neonAuthBaseUrlFromEnv; JWT aud/iss match this value in local fixture mode.
export NEON_AUTH_URL="${NEON_AUTH_URL:-https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth}"
export NEXT_PUBLIC_NEON_AUTH_URL="${NEXT_PUBLIC_NEON_AUTH_URL:-$NEON_AUTH_URL}"

exec bash "$ROOT/scripts/platform-console-dev-server.sh"
