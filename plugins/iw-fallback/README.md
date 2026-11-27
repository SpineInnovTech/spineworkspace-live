# IntegrateWise Fallback (`iw-fallback`)

When Claude's usage limit is reached, keep the same Claude Code session going on OpenRouter.

Claude Code keeps every session under `~/.claude/projects`, and `--continue` or `--resume <id>` reopens
it whatever model serves the next turn. This plugin changes only the provider, for that one run. The
session's history, files and tool state carry over. Evidence of the live runs:
`docs/evidence/2026-11-27/claude-continuity-fallback.md`.

## What it does

| Part | When | What |
| --- | --- | --- |
| `hooks/` (`StopFailure`) | Claude stops a turn on a usage limit (`rate_limit`) or billing error | Shows the exact command to continue this session, with its session ID and folder |
| `bin/claude-on-openrouter` | You run it after the stop | Reopens the session on OpenRouter (`--continue` or `--resume <id>`) |
| `/iw-fallback:fallback` | Any time | Says which model the fallback would use right now and why |

## Which model

1. `IW_FALLBACK_MODEL`, when set, is used as given.
2. Otherwise the command checks the account's OpenRouter credit:
   - credit left → `openrouter/auto-code`, OpenRouter's Auto Router for coding agents;
   - no credit → `openrouter/free`, the free-models router, and it says so. Paid models answer HTTP 402
     on an account that has never bought credits.

Other choices for `IW_FALLBACK_MODEL`:

| Model | Why you would pick it |
| --- | --- |
| `openrouter/pareto-code` | Pareto Code Router: a shortlist of strong coding models ranked by coding benchmarks |
| `openrouter/auto` | The general Auto Router |
| `deepseek/deepseek-v4.1-flash-1017` | One fixed, low-cost model: $0.036 per million input tokens, $0.50 output, 1M context, tools |

`deepseek/deepseek-v4.1-flash-1017:batch` does not work here. OpenRouter serves `:batch` models only
through its batch adapter and refuses them on the chat and messages endpoints that Claude Code uses
(HTTP 404, checked 2026-11-27).

The routers choose a model per request. They are not limited to non-Claude models.

## Use

Install from this repository's marketplace:

```bash
claude plugin marketplace add SpineInnovTech/spineworkspace-live --sparse .claude-plugin plugins
```

```bash
claude plugin install iw-fallback@integratewise
```

Set your OpenRouter key in your shell profile: `export OPENROUTER_API_KEY=sk-or-...`. In a Claude cloud
session with the OpenRouter network secret saved, use any placeholder, for example `proxy-injected`.

When Claude stops on the limit, run the command the hook shows: it has the plugin's full path, the
project folder and the session ID. `/iw-fallback:fallback` prints the same command at any time.

Inside this repository the short form also works:

```bash
plugins/iw-fallback/bin/claude-on-openrouter --continue
```

On your own computer, OpenRouter's Ori does the same with OAuth sign-in and no key:
`ori claude --model openrouter/auto-code --continue`.

## Limits

| Limit | What happens |
| --- | --- |
| Claude's 5-hour limit | Turn stops with `rate_limit`; the hook shows the resume command (tested) |
| Claude's weekly limit | Same: `rate_limit`, same hook message (tested) |
| OpenRouter free models, under $10 of credits ever bought | 20 requests a minute, 50 a day; every model turn in a session is one request |
| OpenRouter free models, $10 or more bought | 1,000 a day |
| OpenRouter paid models (`auto-code`, `pareto-code`, DeepSeek) | No platform request cap; billed per token against your budget |

The free daily count resets at 00:00 UTC. When it is used up and the account has no credits, the
command says so and does not start Claude Code. The OpenRouter key and workspace budgets set your spend
ceiling.

## Notes

- A free model's provider may log or train on what you send. Your OpenRouter privacy settings decide which
  providers are allowed.
- A Claude Code cloud session's history lives in its container. There, the work continues through its
  branch and pull request, not this command.
- Tests: `node --test plugins/iw-fallback/test/fallback.test.mjs`.
