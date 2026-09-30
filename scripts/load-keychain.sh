#!/bin/bash
# Load SpineWorkspace secrets from macOS Keychain into current shell
# Usage: source scripts/load-keychain.sh

SERVICE="SpineWorkspace"

get_keychain() {
  security find-generic-password -s "$SERVICE-$1" -a "spineworkspace" -w 2>/dev/null
}

export CLOUDFLARE_ACCOUNT_ID=$(get_keychain CLOUDFLARE_ACCOUNT_ID)
export CLOUDFLARE_API_TOKEN=$(get_keychain CLOUDFLARE_API_TOKEN)
export CLOUDFLARE_DNS_TOKEN=$(get_keychain CLOUDFLARE_DNS_TOKEN)
export CLOUDFLARE_WORKERS_AI_TOKEN=$(get_keychain CLOUDFLARE_WORKERS_AI_TOKEN)
export R2_ACCESS_KEY_ID=$(get_keychain R2_ACCESS_KEY_ID)
export R2_SECRET_ACCESS_KEY=$(get_keychain R2_SECRET_ACCESS_KEY)
export R2_S3_ENDPOINT=$(get_keychain R2_S3_ENDPOINT)
export CF_AI_GATEWAY_TOKEN=$(get_keychain CF_AI_GATEWAY_TOKEN)
export DESCOPE_PROJECT_ID=$(get_keychain DESCOPE_PROJECT_ID)
export DESCOPE_MANAGEMENT_KEY=$(get_keychain DESCOPE_MANAGEMENT_KEY)
export NEXT_PUBLIC_DESCOPE_PROJECT_ID=$(get_keychain DESCOPE_PROJECT_ID)
export RESEND_API_KEY=$(get_keychain RESEND_API_KEY)
export OPENROUTER_API_KEY=$(get_keychain OPENROUTER_API_KEY)
export OPENCODE_API_KEY=$(get_keychain OPENCODE_API_KEY)
export OMNIROUTER_API_KEY=$(get_keychain OMNIROUTER_API_KEY)
export NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=$(get_keychain CLERK_PUBLISHABLE_KEY)
export CLERK_SECRET_KEY=$(get_keychain CLERK_SECRET_KEY)
export VERCEL_TOKEN=$(get_keychain VERCEL_TOKEN)
export GROK_API_KEY=$(get_keychain GROK_API_KEY)
export HF_TOKEN=$(get_keychain HF_TOKEN)
export GITHUB_TOKEN=$(get_keychain GITHUB_TOKEN)
export NANGO_SECRET_KEY=$(get_keychain NANGO_SECRET_KEY)
export CF_ACCESS_CLIENT_ID=$(get_keychain CF_ACCESS_CLIENT_ID)
export CF_ACCESS_CLIENT_SECRET=$(get_keychain CF_ACCESS_CLIENT_SECRET)
export SPINE_SYNC_SECRET=$(get_keychain SPINE_SYNC_SECRET)
export MANUS_API_KEY=$(get_keychain MANUS_API_KEY)
export CODA_MCP_KEY=$(get_keychain CODA_MCP_KEY)
export SANITY_TOKEN=$(get_keychain SANITY_TOKEN)
export HOSTINGER_API_KEY=$(get_keychain HOSTINGER_API_KEY)
export OLLAMA_API_KEY=$(get_keychain OLLAMA_API_KEY)
export TELEGRAM_BOT_TOKEN=$(get_keychain TELEGRAM_BOT_TOKEN)
export CLOUDFLARE_TUNNEL_TOKEN=$(get_keychain CLOUDFLARE_TUNNEL_TOKEN)
export GATEWAY_CF_TOKEN=$(get_keychain GATEWAY_CF_TOKEN)
export KIMI_CF_TOKEN=$(get_keychain KIMI_CF_TOKEN)

echo "✅ Loaded $(env | grep -c "^$SERVICE\|^CLOUDFLARE\|^DESCOPE\|^R2_\|^CF_\|^OPENROUTER\|^CLERK\|^VERCEL\|^GROK\|^HF_\|^GITHUB_\|^NANGO_\|^SPINE_\|^RESEND\|^OMNIROUTER\|^OPENCODE\|^NEXT_PUBLIC") secrets from keychain"
