# ZCode Sessions

This directory contains imported ZCode agent sessions from the dev-spine-vault, organized by session type.

## Session Structure

- **`log/`** - Session log files from ZCode agent runs
- **`memories/`** - Agent memory and session state files
- **`v2-sessions/`** - ZCode v2 session data and metadata
- **`SESSION_CLASSIFICATION.md`** - Session classification and unmaterialized items (from source)

## Import Process

To import the latest ZCode sessions:

```bash
./scripts/import-zcode-sessions.sh
```

This script copies selective session data from `/Users/nirmal/dev-spine-vault/session-logs/zcode` to this repository.

## What's Included

- Session logs and metadata
- Agent memory files
- V2 session data
- Session classification documentation

## What's Excluded

To manage repository size, the following large directories are skipped:
- `artifacts/` - Large JSON artifacts from tool calls
- `db/` - Session database files
- `exec/` - Execution artifacts
- `rollout/` - Rollout-related files

## Source Location

Original data is maintained in:
```
/Users/nirmal/dev-spine-vault/session-logs/zcode
```

## Notes

- ZCode sessions contain detailed agent interaction logs
- Memory files track agent state and context across sessions
- V2 sessions represent the newer ZCode session format
- This selective import balances repository size with session utility