# Replit Code Gen plugin: local and read-only live evidence

**Date:** 2026-12-10. **Where:** Claude Code cloud session on branch `claude/project-thread-bne6wr`
(base `85430ae2`), Claude Code 2.1.341, Node 22, with the claude.ai Replit connector.

**Question:** can Claude Code use Replit Agent as a code generator while GitHub stays canonical:
send work only to the project's Repl, bring back only what the Agent changed, and stop unsafe
landings and publishes before they happen?

**Answer:** the landing, audit and guard parts work, on fixtures and on real Repl content. A paid
`update_app_using_prompt` round trip was not run in this session (see Not proven).

## What was checked

| Check | Result |
| --- | --- |
| `node --test plugins/replit-codegen/test/*.test.mjs` | 23/23 pass: guard decisions, config loading, glob patterns, the hook process, 3-way landing (add, modify, delete, clean merge, conflict, base-ref harvest, dry run), drift compare, diff parsing, audit rules |
| `claude plugin validate plugins/replit-codegen` | Validation passed; provides the PreToolUse hook and the `generate` and `harvest` skills. Directory-listing warning only: no icon |
| `claude plugin validate .claude-plugin/marketplace.json` | Validation passed, as before the change |
| Replit MCP endpoint | `https://mcp.replit.com/server/mcp` answers 401 with protected-resource metadata (authorization server `replit.com/oidc`, scopes `apps:read apps:write offline_access`) |
| `read_app_file` on the configured Repl's `.replit` (read-only, no Agent call) | Raw text, no line numbers. It equals `main`'s `.replit` plus Replit-added `[nix]` and `[agent]` sections |
| `replit-delta compare` on that snapshot against `origin/main` | `differs: [".replit"]` |
| `replit-delta apply --base-ref origin/main` in a scratch worktree | `modified: [".replit"]`, no conflicts |
| `audit-landing --scope apps/platform/` on that worktree | exit 1: `.replit` blocked as out of scope and as a protected path |
| Guard hook with the committed project config | Agent call on the configured Repl: no decision (normal flow). `update_app_using_prompt` on another Repl: deny. `ask_question` on another Repl: deny. `publish_app`: deny. `create_app_from_prompt`: ask. `read_app_file` on another Repl: no decision |

## Not proven

- No `update_app_using_prompt` call was made: it spends Replit Agent usage and the configured Repl is
  in use by another work thread. Whether that tool returns before the Agent finishes is recorded as
  unobserved in `plugins/replit-codegen/references/replit-tools.md`.
- The hook was run as a process with real event JSON, not inside an interactive Claude Code session
  that loaded the plugin, so the "ask" prompt UI was not seen.
- `scripts/skills-distribution.test.mjs` already failed on `main` before this change
  (`.cursor-plugin/marketplace.json` out of sync with `.claude-plugin/marketplace.json`); the new
  marketplace entry is part of the same drift and was not regenerated here.
