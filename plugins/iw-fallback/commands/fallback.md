---
description: Show how to continue this session on OpenRouter if Claude's usage limit is reached, and which model it would use right now
allowed-tools: Bash(NODE_USE_ENV_PROXY=1 node:*)
---

The user wants to know how to keep this session going on OpenRouter when Claude's usage limit is reached.

1. Run `NODE_USE_ENV_PROXY=1 node "${CLAUDE_PLUGIN_ROOT}/scripts/pick-model.mjs"` and read both outputs: stdout is the model the
   fallback would use now, stderr says why (for example, no OpenRouter credits means `openrouter/free`).
   If `OPENROUTER_API_KEY` is not set, say that it must be set first and stop.
2. Tell the user, in at most five lines:
   - the command to run in a terminal, in this project's folder, once Claude stops:
     `"${CLAUDE_PLUGIN_ROOT}/bin/claude-on-openrouter" --continue`
     (`--continue` reopens the latest session in that folder, which will be this one);
   - the model it would use now and the reason from step 1;
   - that `IW_FALLBACK_MODEL` picks another model, for example `openrouter/pareto-code` or
     `deepseek/deepseek-v4.1-flash-1017`.
3. Do not run the fallback yourself: it starts a second Claude Code process on this session.
