#!/usr/bin/env bash
# mcp-env.sh — populate MCP server env vars from the Infisical vault.
#
# Source this (don't execute):   source scripts/mcp-env.sh
#
# Resolution order for the bootstrap token (INFISICAL_TOKEN):
#   1. already set in the environment (Devin org secrets, CI, .envrc.local)
#   2. macOS keychain entry `infisical-token` (local machines)
#
# Every var an MCP config references via ${env:VAR} is fetched from
# Infisical project iw-providers (env=prod, path=/) in ONE call and
# exported. Vars that are absent from the vault keep any pre-existing
# value. Works identically on laptops and in cloud sessions — the only
# thing a fresh environment needs is INFISICAL_TOKEN.

IW_PROJECT_ID="6b21acb7-79c9-48bf-82e7-bf1a4dc9c031"
IW_ENV="prod"

# --- bootstrap: INFISICAL_TOKEN ------------------------------------------------
if [ -z "${INFISICAL_TOKEN:-}" ]; then
  if command -v security >/dev/null 2>&1; then
    INFISICAL_TOKEN="$(security find-generic-password -s infisical-token -w 2>/dev/null)"
    export INFISICAL_TOKEN
  fi
fi

if [ -z "${INFISICAL_TOKEN:-}" ]; then
  echo "mcp-env: INFISICAL_TOKEN not set and no keychain entry 'infisical-token' — MCP env vars unresolved" >&2
  return 1 2>/dev/null || exit 1
fi

if ! command -v infisical >/dev/null 2>&1; then
  echo "mcp-env: infisical CLI not installed — MCP env vars unresolved" >&2
  return 1 2>/dev/null || exit 1
fi

# --- vars MCP configs reference ------------------------------------------------
MCP_ENV_VARS=(
  MCP_TUNNEL_TOKEN
  DESCOPE_HOST_KEY_CLAUDE_CODE
  DESCOPE_HOST_KEY_CLAUDE_DESKTOP
  DESCOPE_HOST_KEY_CURSOR
  DESCOPE_HOST_KEY_WINDSURF
  DESCOPE_HOST_KEY_OPENCODE
  DESCOPE_HOST_KEY_CODEX
  DESCOPE_HOST_KEY_ZED
  DESCOPE_HOST_KEY_DEVIN
  MCP_AUTH_TOKEN
  VERCEL_TOKEN
  PIPEDRIVE_API_TOKEN
  ZAI_API_KEY
  Z_AI_API_KEY
  PERPLEXITY_API_KEY
  OMNIROUTE_API_KEY
  BRAVE_API_KEY
  FIRECRAWL_API_KEY
  GRAFANA_SERVICE_ACCOUNT_TOKEN
  GRAFANA_URL
  ZOHO_BOOKS_MCP_URL
  NGROK_AUTHTOKEN
  DEVIN_API_KEY
  WINDSURF_API_KEY
  HF_TOKEN
  FIGMA_ACCESS_TOKEN
  GITHUB_MODELS_TOKEN
  SUPABASE_ACCESS_TOKEN
)

_dump="$(infisical export --env="$IW_ENV" --path=/ --projectId="$IW_PROJECT_ID" --format=dotenv 2>/dev/null)"
if [ -z "$_dump" ]; then
  echo "mcp-env: infisical export failed (token expired? scope?)" >&2
  return 1 2>/dev/null || exit 1
fi

_missing=()
for _var in "${MCP_ENV_VARS[@]}"; do
  _val="$(printf '%s\n' "$_dump" | sed -n "s/^${_var}=//p" | head -1 | sed 's/^["'\'']//;s/["'\'']$//')"
  if [ -n "$_val" ]; then
    export "$_var=$_val"
  else
    eval "_cur=\${${_var}:-}"
    [ -z "$_cur" ] && _missing+=("$_var")
  fi
done

# --- non-secret machine-local vars ----------------------------------------------
# SPINE_WORKSPACE is a filesystem path, not a vault secret.
if [ -z "${SPINE_WORKSPACE:-}" ]; then
  export SPINE_WORKSPACE="${HOME}/Github"
fi

if [ ${#_missing[@]} -gt 0 ]; then
  echo "mcp-env: ${#_missing[@]} var(s) not in vault and unset: ${_missing[*]}" >&2
fi

unset _dump _var _val _missing
