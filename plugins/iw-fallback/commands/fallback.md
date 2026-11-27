---
description: Show how to run this session on OpenRouter model routing (any time, or after Claude's usage limit), and which models it would use right now
allowed-tools: Bash(NODE_USE_ENV_PROXY=1 node:*)
---

The user wants to know how to run this session on OpenRouter model routing instead of Claude models.

1. Run `NODE_USE_ENV_PROXY=1 node "${CLAUDE_PLUGIN_ROOT}/scripts/pick-model.mjs"`. Its stderr says what it
   chose and why (for example, no OpenRouter credits means `openrouter/free` for everything). Its stdout
   lists the models: `IW_MAIN_MODEL` is the main one, and each `ANTHROPIC_DEFAULT_<TIER>_MODEL` with its
   `_NAME` is what `/model` will offer. If `OPENROUTER_API_KEY` is not set, say that it must be set first and stop.
2. Tell the user, in at most six lines:
   - the command to run in a terminal, in this project's folder:
     `"${CLAUDE_PLUGIN_ROOT}/scripts/claude-on-openrouter" --continue`
     (`--continue` reopens the latest session in that folder, which will be this one once it stops);
   - the main model and the reason from step 1, and the choices `/model` will list;
   - that they choose with `IW_MODEL=<any OpenRouter model id>`, `IW_MODEL=ask` for a menu, or `/model`
     inside the session; plain `claude` stays native Claude.
3. Do not run it yourself: it starts a second Claude Code process on this session.
