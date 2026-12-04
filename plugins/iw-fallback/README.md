# IntegrateWise Fallback (`iw-fallback`)

Run Claude Code on OpenRouter model routing instead of Claude models, for any session or for the same
session once Claude's usage limit is reached. Model routing is the default; the model is always your
choice. Plain `claude` stays native Claude.

Claude Code keeps every session under `~/.claude/projects`, and `--continue` or `--resume <id>` reopens
it whatever model serves the next turn. Only the provider changes; the session's history, files and tool
state carry over. Evidence of the live runs: `docs/evidence/2026-11-27/claude-continuity-fallback.md`.

## What it does

| Part | When | What |
| --- | --- | --- |
| `scripts/claude-on-openrouter` | Any session, or after a stop | Runs Claude Code on OpenRouter; every model tier routed (below) |
| `hooks/` (`StopFailure`) | Claude stops on the 5-hour or weekly limit (`rate_limit`) or a billing error | Shows the exact command to continue this session, with its ID and folder |
| `/iw-fallback:fallback` | Any time | Says which models a routed run would use now and why |

```bash
claude-on-openrouter                        # new session, routed
claude-on-openrouter --continue             # the latest session in this folder
claude-on-openrouter --resume <session-id>  # a specific session
```

Inside this repository the command is `plugins/iw-fallback/scripts/claude-on-openrouter` (the old
`plugins/iw-continuity/fallback/claude-on-openrouter.sh` forwards to it). The hook's message and
`/iw-fallback:fallback` print the full path for an installed plugin.

## Choosing the model

| How | Effect |
| --- | --- |
| Nothing | Model routing: `openrouter/auto-code`, OpenRouter's Auto Router for coding agents |
| `IW_MODEL=<any OpenRouter model id>` | That model, for example `openrouter/pareto-code` or `x-ai/grok-4.7` |
| `IW_MODEL=ask` | A menu at launch; type a number or any model id |
| `/model` in the session | The routed choices below, or any OpenRouter model id |

No Claude model is used unless you pick one. Claude Code's own model tiers, the small background model
and subagents are all pointed at OpenRouter choices, and `/model` shows them by their real names:

| Claude Code tier | Routed to | Shown in `/model` as |
| --- | --- | --- |
| Main model, opus, subagents | `openrouter/auto-code` (or your `IW_MODEL`) | Auto Code (OpenRouter router) |
| sonnet | `openrouter/pareto-code` | Pareto Code (OpenRouter router) |
| haiku, background tasks | `deepseek/deepseek-v4.1-flash-1017` | DeepSeek V4.1 Flash |
| fable | `openrouter/free` | Free router (OpenRouter) |

While the account has no OpenRouter credits, everything uses `openrouter/free`: paid models answer
HTTP 402 on an account that has never bought credits. The command says so, and reports the free requests
left today. A paid `IW_MODEL` is still honoured, with a warning that it will answer 402.

`deepseek/deepseek-v4.1-flash-1017:batch` cannot serve a session: OpenRouter serves `:batch` models only
through its batch adapter and refuses them on the chat and messages endpoints (HTTP 404, checked
2026-11-27). The routers choose a model per request from OpenRouter's whole catalogue.

## Limits

| Limit | What happens |
| --- | --- |
| Claude's 5-hour limit | Turn stops with `rate_limit`; the hook shows the resume command (tested) |
| Claude's weekly limit | Same: `rate_limit`, same hook message (tested) |
| OpenRouter free models, under $10 of credits ever bought | 20 requests a minute, 50 a day; every model turn in a session is one request |
| OpenRouter free models, $10 or more bought | 1,000 a day |
| OpenRouter paid models (`auto-code`, `pareto-code`, DeepSeek) | No platform request cap; billed per token against your budget |

The free daily count resets at 00:00 UTC. When it is used up and the account has no credits, the command
says so and does not start Claude Code.

## Install

```bash
claude plugin marketplace add SpineInnovTech/spineworkspace-live --sparse .claude-plugin plugins skills
```

```bash
claude plugin install iw-fallback@spine-network
```

Put your OpenRouter key in your shell profile: `export OPENROUTER_API_KEY=sk-or-...`. In a Claude cloud
session with the OpenRouter network secret saved, any placeholder works, for example `proxy-injected`.
To make routing your everyday default, alias it, for example `alias cr='<plugin path>/scripts/claude-on-openrouter'`,
and keep `claude` for native Claude.

On your own computer, OpenRouter's Ori does the same with OAuth sign-in:
`ori claude --model openrouter/auto-code --continue` (not tested here).

## Notes

- A free model's provider may log or train on what you send. Your OpenRouter privacy settings decide which
  providers are allowed.
- A Claude Code cloud session's history lives in its container. There, the work continues through its
  branch and pull request, not this command.
- How the interactive `/model` picker shows the renamed tiers was not observed (no terminal in the build
  sandbox); the tier redirects themselves were verified live.
- Tests: `node --test plugins/iw-fallback/test/fallback.test.mjs`.
