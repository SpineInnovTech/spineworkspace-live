# Codex Sessions

This directory contains imported Codex work sessions from iCloud, organized by date.

## Session Structure

Each session directory (e.g., `2026-09-02`) contains the work output from that day's Codex sessions, organized by session topic.

## Import Process

To import the latest Codex sessions:

```bash
./scripts/import-codex-sessions.sh
```

This script copies the most recent 15 sessions from your iCloud Codex directory to this repository.

## Currently Imported Sessions

- `2026-09-02` - Latest session
- `2026-09-01` - Previous day
- `2026-08-27` - Earlier sessions
- `2026-08-26` - Earlier sessions  
- `2026-08-25` - Earlier sessions
- `2026-08-24` - Earlier sessions
- `2026-08-23` - Earlier sessions
- `2026-08-21` - Earlier sessions
- `2026-08-20` - Earlier sessions
- `2026-08-19` - Earlier sessions
- `2026-08-18` - Earlier sessions
- `2026-08-17` - Earlier sessions
- `2026-08-14` - Earlier sessions
- `2026-08-13` - Earlier sessions

## Notes

- The original Codex directory contains 189,176 files across many sessions
- Only recent sessions are imported to manage repository size
- Sessions are organized chronologically
- Each session contains the complete work output for that day

## Future Improvements

- Consider selective import based on session topics
- Add session indexing/search capabilities
- Implement session summarization for better navigation