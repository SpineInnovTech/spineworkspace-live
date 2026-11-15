# Continuity-first rule and shared session memory — 2026-10-22

**Scope:** agent instructions in this repository, plus the shared `continuity/sessions` data branch.

## Change

- **Rule.** `AGENTS.md` gains a section, "Continuity first: no agent starts as a silo (mandatory)". Every agent reads the shared session state before working and continues from it. `CLAUDE.md`, `GEMINI.md`, `.cursorrules` and the new `.github/copilot-instructions.md` point to that rule.
- **Where the state comes from.**
  - On the founder's machine, `session-harvest.py` (in `dev-spine-vault/iw-spine-memory/bin/`) runs every 30 minutes under launchd. It reads each agent's own session history, read-only and redacted:
    - Kiro CLI and IDE, Codex, Cursor, Antigravity and opencode;
    - cloud agents' pull requests.
  - It writes:
    - per-session summaries and `LATEST.md` to the desk;
    - this repository's slice to `origin/continuity/sessions`, a data-only branch that is never merged, so cloud agents can read it from any checkout.
- **What summaries contain:** goal, latest outcome, counts, and the commits made in the repository during the session. No transcripts. Secrets and home-directory paths are removed before writing, and a check fails closed if anything matching a secret pattern or a home path remains.

## Checks run

| Check                                                | Result                                                                                             |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Harvester on the last 14 days                        | 72 sessions summarized: kiro-cli 12, kiro-ide 13, codex 17, cursor 5, antigravity 15, cloud PRs 10 |
| Secret-pattern scan over the desk and the repo slice | 0 hits                                                                                             |
| Home-path scan over `origin/continuity/sessions`     | 0 files                                                                                            |
| Publish                                              | `origin/continuity/sessions` created; 28 files for this repository                                 |
| Repeated run                                         | Rewrites only sessions that changed (rendered-content check)                                       |
| Shared working tree during publish                   | Status hash, HEAD and branch unchanged (private index; no checkout)                                |

## Not proven by this change

- Whether each tool actually follows the rule. That is instruction-level, not enforced.
- Ingestion into the product's own memory (session-logs, `/v1/memory/evolution` → Book of Records). It is deferred until both endpoints require authentication: today session-logs reads are unauthenticated, and the evolution route has no credential check.
- Cloud agents other than those with PRs in the configured repositories (`SpineInnovTech/spineworkspace-live`, `SpineInnovTech/spinemarketing`).
