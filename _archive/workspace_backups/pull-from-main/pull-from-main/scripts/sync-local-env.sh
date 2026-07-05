#!/usr/bin/env bash
# Sync root .env to apps/web/.env.local and to services/*/.dev.vars for local dev.
# Run from repo root. Requires .env to exist (copy from .env.example).
#
# This is the recommended way to populate local dev config after editing .env.
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV="$ROOT/.env"

if [ ! -f "$ENV" ]; then
  echo "No .env at repo root. Copy .env.example to .env and set values."
  exit 1
fi

echo "Syncing from $ENV ..."

# -----------------------------------------------------------------------------
# apps/web/.env.local — Vite only loads VITE_* vars
# -----------------------------------------------------------------------------
WEB_ENV="$ROOT/apps/web/.env.local"
mkdir -p "$(dirname "$WEB_ENV")"
{
  grep -E '^VITE_' "$ENV" 2>/dev/null || true
} > "$WEB_ENV"
echo "✓ Wrote VITE_* → $WEB_ENV"

# -----------------------------------------------------------------------------
# Helper to copy matching lines to a service's .dev.vars
# -----------------------------------------------------------------------------
copy_vars() {
  local target=$1
  shift
  local patterns=("$@")
  local out="$ROOT/$target"
  mkdir -p "$(dirname "$out")"

  {
    for pat in "${patterns[@]}"; do
      grep -E "$pat" "$ENV" 2>/dev/null || true
    done
  } > "$out"

  echo "✓ Wrote → $target"
}

# Gateway (auth, webhooks, connectors)
copy_vars services/gateway/.dev.vars \
  '^SUPABASE_URL=' '^SUPABASE_SERVICE_ROLE_KEY=' '^GITHUB_WEBHOOK_SECRET=' \
  '^NANGO_SECRET_KEY=' '^DATABASE_URL=' \
  '^GOOGLE_CLIENT_ID=' '^GOOGLE_CLIENT_SECRET=' \
  '^AI_GATEWAY_ID='

# Intelligence layer (consolidated Think/Act/Govern + Twin runtime)
# AI routing goes through Cloudflare AI Gateway (iw-cognition).
# Direct OpenRouter keys are no longer used for the primary path.
copy_vars services/intelligence/.dev.vars \
  '^SUPABASE_URL=' '^SUPABASE_SERVICE_ROLE_KEY=' \
  '^GROK_API_KEY=' '^HF_TOKEN=' '^DATABASE_URL=' \
  '^AI_GATEWAY_ID='


# Legacy services (still present for reference or partial use)
copy_vars services/think/.dev.vars \
  '^SUPABASE_URL=' '^SUPABASE_SERVICE_KEY='

copy_vars services/knowledge/.dev.vars \
  '^SUPABASE_URL=' '^SUPABASE_SERVICE_ROLE_KEY='


# Connector / MCP
copy_vars services/connector/.dev.vars \
  '^NANGO_SECRET_KEY=' '^SUPABASE_URL='

copy_vars services/mcp-connector/.dev.vars \
  '^SUPABASE_URL=' '^SUPABASE_SERVICE_ROLE_KEY=' '^MCP_CONNECTOR_API_KEY='

# HF lab service
copy_vars services/huggingface-inference/.dev.vars \
  '^HF_TOKEN=' '^HF_API_URL='

# Pipeline
copy_vars services/pipeline/.dev.vars \
  '^DATABASE_URL=' '^SUPABASE_URL=' '^AI_GATEWAY_ID='

echo ""
echo "Sync complete."
echo "Restart any running wrangler dev / vite processes."
echo ""
echo "Reminder: For production deploys use Cloudflare Secrets Store or 'wrangler secret put'."
echo "          Do not rely on .dev.vars or root .env in CI or production."