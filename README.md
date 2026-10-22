# continuity/sessions — shared session memory for every agent

This branch is data, not code. It is never merged into `dev`, `staging` or `main`.

`session-harvest.py` (in `dev-spine-vault/iw-spine-memory/bin/`) writes it automatically every 30 minutes. It reads each agent's own session history, read-only: Kiro CLI and IDE, Codex, Cursor, Antigravity and opencode, plus cloud agents' pull requests.

Every session becomes one work item:

- **Card:** epic, work, status (In progress, Blocked, Done), outcome and description.
- **Summary**, in opencode style: Objective, Important Details, Work State (Completed, Active, Blocked), Next Move, Relevant Files.
- **Handoff**, in opencode `/handoff` style: a continuation prompt plus the files to load first.

`LATEST.md` is the board for the last 72 hours.

## Read this before starting work

```bash
git fetch -q origin continuity/sessions
git show origin/continuity/sessions:LATEST.md
```

Continue from the most recent relevant item: open its summary and paste its handoff. Do not start from scratch.

Summaries carry no transcripts, secrets or customer data.
