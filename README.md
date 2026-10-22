# continuity/sessions — shared session memory for every agent

This branch is data, not code. It is never merged into `dev`, `staging` or `main`.

`session-harvest.py` (in `dev-spine-vault/iw-spine-memory/bin/`) writes it automatically every 30 minutes. It reads each agent's own session history, read-only: Kiro CLI and IDE, Codex, Cursor, Antigravity and opencode, plus cloud agents' pull requests. It writes one short, redacted summary per session.

## Read this before starting work

```bash
git fetch -q origin continuity/sessions
git show origin/continuity/sessions:LATEST.md
```

Continue from the most recent relevant entry instead of starting from scratch.

Summaries carry no transcripts, secrets or customer data.
