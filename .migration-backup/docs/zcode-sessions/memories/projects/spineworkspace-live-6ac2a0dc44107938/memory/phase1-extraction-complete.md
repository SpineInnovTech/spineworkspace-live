---
name: phase1-extraction-complete
description: Phase 1 read-only source index completed for Customer Zero Dev Spine bootstrap
metadata:
  node_type: memory
  type: project
  originSessionId: sess_9e25de8d-3eb6-4d0e-96c0-6429f0989869
---

## Phase 1 Complete — Read-Only Source Index

**Status:** STAGING ONLY at `~/Dropbox/SpineWorkspace/Memory/dev-spine-staging/phase1/`

**Sources scanned:** `~/.codex` (340 sessions), `~/.kimi` (32 sessions), `~/.gstack/projects` (2 projects), `~/.cloudflared`, existing iw-memory structure

**Outputs created:**

- `index/sessions.index.jsonl` — 372 session records (340 codex + 32 kimi)
- `index/kimi-user-history.jsonl` — 22 prompt-log files indexed
- `index/gstack-timeline.jsonl` — 2 gstack projects with skill histograms; **decision ledgers: none exist yet**
- `projects/registry.json` — 33 projects with session counts, byte totals, activity ranges
- `infrastructure/cloudflared.json` — tunnel ID + ingress hostnames
- `existing-vault/manifest.json` — iw-memory structure counts

**Key metrics:**

- 372 sessions total (340 codex + 32 kimi)
- 33 projects registered
- Top: spineworkspace-live (144 sessions, 2.0GB, Jul 12 → Aug 25)
- Zero secret leaks (secret exclusion: auth.json/.env*/*.pem/\*.key/credentials|secrets|tokens/ + 9 credential regexes)

**Three review decisions needed before Phase 2:**

1. **Scratch-vs-real projects**: slugs like `referenced-chatgpt-conversation-this-is-an` (76 sessions) are paste/scratch folders — each registry entry carries raw `cwds` for real/scratch classification
2. **Kimi attribution**: zero Kimi wires contain cwd — all 32 are `kimi-user-<hash>` — content-signal attribution deferred to Phase 2
3. **Codex first-prompt quality**: some captured `<environment_context>` wrapper; `thread_name` compensates

**Staging location:** `~/Dropbox/SpineWorkspace/Memory/dev-spine-staging/phase1/`
**Extractor:** `tools/extract_phase1.py` (deterministic, re-runnable, secret-excluding)
**README:** staged at `phase1/README.md` with full checklist
