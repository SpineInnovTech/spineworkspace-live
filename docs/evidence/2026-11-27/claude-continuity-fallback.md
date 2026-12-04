# Claude continuity fallback: live evidence

**Date:** 2026-11-27. **Where:** Claude Code cloud session, environment "SpineWorkspace (Composio)",
network unrestricted. OpenRouter and Supermemory keys are saved as network secrets on that environment;
the proxy injects them, so no key appears in commands or files.

**Question:** when Claude's usage limit is reached, can the same coding session continue on another
provider without losing its state?

**Answer:** yes, on OpenRouter. A Claude Code session started on Claude, resumed under the same session ID
on an OpenRouter model, kept its context and edited code with Claude Code's tools. Paid OpenRouter models
need purchased credits first.

## Session continuity: Claude → OpenRouter (same session)

| Step | Provider and model | What was asked | Result |
| --- | --- | --- | --- |
| 1 | Claude, `claude-opus-5-5` | Remember the codeword ORCHID-7 | `stored`; session `53717c7c-97c1-4b15-ac0d-a2af3a02ab68` |
| 2 | OpenRouter, `anthropic/claude-sonnet-5.5` | `--resume` the session; what is the codeword? | Session reopened and the request reached OpenRouter, which answered HTTP 402: "Insufficient credits. This account never purchased credits." |
| 3 | OpenRouter, `nvidia/nemotron-3-ultra-550b-a55b:free` | `--resume` the session; what is the codeword? | `ORCHID-7`. The session's usage lists both models. |
| 4 | OpenRouter, same free model | Fix the bug in `calc.py` with Read and Edit | `Changed a - b to a + b`; `add(2,3) = 5` afterwards (was `-1`) |
| 5 | `fallback/claude-on-openrouter.sh` (default model) | Codeword and the change? | `Codeword: ORCHID-7; changed a - b to a + b in add().` |

How steps 2 to 4 pointed Claude Code at OpenRouter (the wrapper in step 5 does the same):
`ANTHROPIC_BASE_URL=https://openrouter.ai/api`, `ANTHROPIC_AUTH_TOKEN=<OpenRouter key>`,
`ANTHROPIC_API_KEY=` (empty), `CLAUDE_CODE_USE_CCR_V2` unset, then `claude -p --resume <id> --model <id>`.
Claude Code logs `unrecognized_model` for non-Anthropic model IDs; the runs still succeed.

OpenRouter key status before the runs: limit 250, remaining 250, usage 0, free tier.

## Other checks

- **Supermemory (primary memory store):** `POST https://api.supermemory.ai/ns/integratewise/document`
  with this workstream's handoff card answered HTTP 200 `{"status":"queued"}`. Reading it back was not
  completed: the founder stopped that check.
- **Hermes Cloud agent:** every path on the agent's address, `/v1/models` and `/v1/responses` included,
  redirects to `/auth/login?provider=nous`; a bearer header is redirected to `/login`. The Hermes gateway
  cannot reach a Hermes Cloud agent with a key. Nous's MCP server `https://portal.nousresearch.com/mcp`
  (OAuth) manages cloud agents (list, status, cost, start, stop, update env) but does not send tasks.
- **Ori (OpenRouter's harness for `ori claude --continue`):** the installer was refused by this session's
  auto-mode safety check, so Ori was not installed or tested here. The wrapper tests the same mechanism.

## Tests

`node --test plugins/iw-continuity/gateway/gateway.test.mjs plugins/iw-continuity/fallback/fallback.test.mjs`:
20/20 pass.

## Not shown by this evidence

- Paid OpenRouter models, including `anthropic/claude-sonnet-5.5` (402 until credits are bought).
- Long agentic sessions on a free model; this was a short session with one edit.
- Hugging Face inference as a second fallback provider (not tested).
- The Hermes gateway against a live Hermes API server.

## Update: the `iw-fallback` plugin, OpenRouter routers, and the weekly limit

The founder chose OpenRouter's routers over Claude models through OpenRouter. The fallback became its own
plugin, `plugins/iw-fallback`.

**Router and model check on this account (no credits ever bought):**

| Model | Result |
| --- | --- |
| `openrouter/auto-code`, `openrouter/auto`, `openrouter/pareto-code` | HTTP 402, insufficient credits |
| `openrouter/free` | Answers (routed to a free model) |
| `deepseek/deepseek-v4.1-flash-1017:batch` | HTTP 404 on chat and messages endpoints: batch adapter only |
| `deepseek/deepseek-v4.1-flash-1017` | Listed for interactive use: $0.036/M in, $0.50/M out, 1M context, tools |

`GET /api/v1/credits` returned `total_credits: 0`. `GET /api/v1/key` returned
`free_model_daily_requests: used 13, limit 50`. OpenRouter's limits page: 20 free requests a minute; 50 a day
under $10 of credits ever bought, 1,000 a day at $10 or more; paid models have no platform request cap.

**Live runs of the plugin:**

- `pick-model.mjs` read the $0 balance, chose `openrouter/free` and reported `37 of 50 free requests left today`.
- `bin/claude-on-openrouter --resume 53717c7c… --fork-session` (default selection) answered:
  `Codeword: ORCHID-7; changed a - b to a + b in add().`
- First attempt failed the credit check with `fetch failed`: Node's fetch ignores `HTTPS_PROXY` unless
  `NODE_USE_ENV_PROXY=1`. The command now sets it; the failure was reported, not hidden.

**`StopFailure` hook in real Claude Code** (local server answering 429 `rate_limit_error` with
`anthropic-ratelimit-unified-*` headers, `CLAUDE_CODE_MAX_RETRIES=0`, plugin loaded with `--plugin-dir`):

| Simulated limit | Claude Code said | Hook |
| --- | --- | --- |
| 5-hour (`five_hour`) | "You've hit your 5-hour limit" | Ran on `rate_limit`; message carried `--resume '65f8f2d3-…'`, this run's session ID |
| Weekly (`seven_day`) | "You've hit your weekly limit" | Ran on `rate_limit`; message carried `--resume 'aaffe0b3-…'`, this run's session ID |

A 429 without those headers is shown as "Server is temporarily limiting requests (not your usage limit)".
The hook output was read from Claude Code's hook debug log. How the interactive terminal displays the
`systemMessage` was not observed (no terminal in the sandbox).

Tests: `node --test plugins/iw-fallback/test/fallback.test.mjs plugins/iw-continuity/gateway/gateway.test.mjs`: 30/30.

## Update: model routing by default, with every Claude Code tier redirected

Founder decision: model routing by default, not always Claude models, with the model left to the user.
`bin/claude-on-openrouter` now also sets `ANTHROPIC_MODEL`, `CLAUDE_CODE_SUBAGENT_MODEL`,
`ANTHROPIC_SMALL_FAST_MODEL` and `ANTHROPIC_DEFAULT_{OPUS,SONNET,HAIKU,FABLE}_MODEL` (with `_NAME` and
`_DESCRIPTION`), all read by this Claude Code version (checked in its binary), so that background tasks,
subagents and the `/model` tiers go to OpenRouter choices too.

Live on this account (no credits), each a fresh `-p` session:

| Run | Every model the session used |
| --- | --- |
| Default (no `IW_MODEL`) | `openrouter/free` |
| `IW_MODEL=sonnet` (Claude Code's own tier alias) | `openrouter/free`, through the redirected sonnet tier |

No Claude model was requested in either run. The interactive `/model` picker was not observed (no terminal).

Tests: `node --test plugins/iw-fallback/test/fallback.test.mjs plugins/iw-continuity/gateway/gateway.test.mjs`: 33/33.

Note: `bin/claude-on-openrouter` above moved to `scripts/claude-on-openrouter` in the same PR. claude.ai and Cowork refuse any plugin with a top-level `bin/` directory ([platform support](https://claude.com/docs/plugins/platform-support.md)).
