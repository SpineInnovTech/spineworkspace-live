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
