#!/usr/bin/env bash
# Continue a Claude Code session on OpenRouter when Claude's usage limit is reached.
#
# The session itself is the continuity: Claude Code keeps every session under
# ~/.claude/projects, and `--continue` / `--resume <id>` reopen it whatever model
# serves the next turn. This only swaps the model provider for one run.
#
#   claude-on-openrouter.sh --continue                 # the latest session in this folder
#   claude-on-openrouter.sh --resume <session-id>      # a specific session
#   IW_FALLBACK_MODEL=anthropic/claude-sonnet-5.5 claude-on-openrouter.sh --continue
#
# On your own computer, OpenRouter's Ori does the same with OAuth sign-in:
#   ori claude --model <model> --continue
#
# Needs OPENROUTER_API_KEY. In a Claude cloud session with the OpenRouter network
# secret saved, set it to any placeholder (for example proxy-injected): the proxy
# replaces it with the real key.
set -euo pipefail

: "${OPENROUTER_API_KEY:?OPENROUTER_API_KEY is not set. Export your OpenRouter key (or a placeholder in a cloud session with the saved network secret).}"

# Default: a free model, so the fallback works on an account with no purchased
# credits (paid models return HTTP 402 until credits are bought). With credits,
# anthropic/claude-sonnet-5.5 behaves closest to Claude.
model="${IW_FALLBACK_MODEL:-nvidia/nemotron-3-ultra-550b-a55b:free}"

# Claude Code's own routing variables would otherwise win over the base URL below.
unset CLAUDE_CODE_USE_CCR_V2 CLAUDE_CODE_USE_BEDROCK CLAUDE_CODE_USE_VERTEX

exec env \
  ANTHROPIC_BASE_URL="https://openrouter.ai/api" \
  ANTHROPIC_AUTH_TOKEN="${OPENROUTER_API_KEY}" \
  ANTHROPIC_API_KEY="" \
  "${IW_CLAUDE_BIN:-claude}" --model "${model}" "$@"
