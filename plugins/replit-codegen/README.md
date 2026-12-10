# Replit Code Gen (`replit-codegen`)

Use Replit Agent as a code generator for a GitHub repository from Claude Code. Claude scopes the
change, Replit Agent writes it in the project's Repl, and Claude brings back only what the Agent
changed, merges it 3-way onto a fresh branch, audits it, runs the checks and opens a pull request.
The Repl never pushes: GitHub stays the source of truth.

It builds on the Replit MCP connector (the "Replit plugin" in claude.ai) and adds the parts the
connector lacks: a way to get the Agent's work back into git, guard rails, and a repeatable workflow.

## What it adds

| Part | What it does |
| --- | --- |
| `generate` skill | Scoped request to the configured Repl, snapshot before and after, 3-way landing, audit, tests, draft PR |
| `harvest` skill | Brings code that exists only in a Repl into a PR, merged against the commit the Repl started from |
| `hooks/guard-replit.mjs` (PreToolUse) | Agent calls only on configured Repls; `publish_app` and new Repls follow the project policy |
| `scripts/replit-delta.mjs` | `compare` a Repl snapshot with the checkout; `apply` a before/after snapshot (or a base commit) with `git merge-file` |
| `scripts/audit-landing.mjs` | Blocks out-of-scope and protected paths, secrets, Replit Auth and Replit DB; warns on lockfiles and package manifests |

Invoke the skills as `/replit-codegen:generate <what to build>` and `/replit-codegen:harvest`, or just
ask ("have Replit build the My Connections empty states").

## Guard decisions

| Replit tool | Decision |
| --- | --- |
| `update_app_using_prompt`, `ask_question` | Configured Repl: normal flow. Other Repl: denied. No Repl configured: asks |
| `publish_app` | Project `publish`: `deny`, `ask` (default) or `allow` |
| `create_app_from_prompt`, `import-claude-design-from-url` | Project `createApps`: `deny`, `ask` (default) or `allow` |
| `search_apps`, `list_app_files`, `read_app_file`, status tools | Pass through |

A malformed config never widens access: Agent and publish calls fall back to asking. In a
non-interactive run (`claude -p`) an "ask" cannot be answered, so the call is refused.

## Project config: `.claude/replit-codegen.json`

```json
{
  "repls": [{ "replId": "<uuid from search_apps>", "name": "my-repl", "url": "https://replit.com/@me/my-repl" }],
  "publish": "deny",
  "createApps": "ask",
  "baseRef": "origin/main",
  "branchPrefix": "replit/",
  "protectedPaths": [".github/", "**/migrations/"],
  "warnPaths": ["package.json"],
  "changeRules": ["Project rules copied into every change request"]
}
```

`protectedPaths` and `warnPaths` take gitignore-like patterns: a name without `/` matches anywhere,
a trailing `/` means a directory, `*` and `**` are globs. `.replit`, `replit.nix`, `replit.md` and
`.env` files are always protected; lockfiles always warn. A user can add Repls on their own machine
through the plugin option `repl_ids`.

## Requirements

- Claude Code with plugin support, Node 18 or later, and git.
- The Replit MCP server. On claude.ai and in the Claude apps, connect Replit under Connectors. In the
  CLI: `claude mcp add --transport http replit https://mcp.replit.com/server/mcp`, then authenticate
  in `/mcp`.

## Install

From this repository's marketplace:

```text
/plugin marketplace add SpineInnovTech/spineworkspace-live
/plugin install replit-codegen@spine-network
```

Or for one session: `claude --plugin-dir plugins/replit-codegen`.

## Limits

- `read_app_file` reads text files up to about 100 KB, so binary files and large generated files
  cannot be landed this way.
- Every snapshotted file passes through Claude's context twice. Keep a run to about 20 files.
- The Repl keeps the Agent's edits after landing. Once the PR merges, the Repl should pull `main`.
- See `references/replit-tools.md` for tool costs and what has and has not been observed.

## Tests

```bash
node --test plugins/replit-codegen/test/*.test.mjs
claude plugin validate plugins/replit-codegen
```
