---
name: mac-workspace-state-2026-08-26
description: Mac repo inventory, branch state, duplicates, and model config
  after 2026-08-26 cleanup
metadata:
  node_type: memory
  type: project
  originSessionId: sess_0518fae4-04f7-488d-9fda-6704d9532600
---

# Mac Workspace State — Post-Cleanup Audit

**Captured:** 2026-08-26

## Repo inventory (27 repos across 6 locations, pre-cleanup)

### `/Users/nirmal/Github/` (16 repos)

- `spineworkspace-live` (37 remotes → 30 after prune) — **canonical home for Spine Bridge**
- `spineworkspace-ai-workspace` (20 remotes) — alternate IW app
- `spineworkspace-lg` (18 remotes → 9 after prune) — landing/marketing
- `iw-one-auth-ecosystem` (1 remote) — auth layer
- `iw-spine-network-mcp` (5 remotes → 8 after prune) — Next.js workbench (consume, not extend)
- `Spineworkspace-docs-wiki` (9 remotes) — Mintlify wiki
- `v0-spineworkspace-core-engine` (6 remotes) — 535 Dependabot vulns, needs triage
- `spineworkspace-os` (1 remote, on `feature/4-hats-architecture-implementation`)
- `mintlify-docs` (8 remotes) — auto-branches
- `repos/conductor-playground` (1 remote + local `lincoln`)
- `org-mem.bookofprojects-spineworkspace` (1 remote)
- `Spineworkspacebusinessoperationsdesign` (1 remote)
- `spineworkspace-views` (1 remote)
- `spineworkspace-branding` (1 remote)
- `gstack` (1 remote)
- `mimo-v2.5-pro-space` (1 remote)

### `/Users/nirmal/conductor/repos/` (2 repos)

- `customer-zero` — Conductor-managed, worktree pruned
- `iw-one-auth-ecosystem` — Conductor-managed, worktree pruned, **identical HEAD (14e9f44) to `/Github/` copy** (safe)

### `/Users/nirmal/Documents/`

- `spineworkspace-live` (orphan) — **REMOVED** (no remote, dead clone)
- `antigravity/intelligent-faraday` — local only
- `Documents - NirmalPrinceJ-Spineworkspace/portfolio-nirmal` — access failed (path has spaces)

## Branch cleanup — executed 2026-08-26

**Deleted:** 33 stale remote branches across 4 repos

- `Spineworkspace-docs-wiki`: 5 v0/\* branches
- `v0-spineworkspace-core-engine`: 6 v0/\* branches
- `conductor/iw-one-auth-ecosystem`: 17 branches (claude/session-4mhrm9 + 16 v0/\*)
- `conductor/customer-zero`: 5 v0/\* branches

**Already-gone (no action):** 24 branches in `spineworkspace-live`, `spineworkspace-lg`, `iw-spine-network-mcp` — `git push --delete` returned "remote ref does not exist" because they were previously pruned or never on origin.

**Conductor worktrees pruned:**

- `customer-zero`: `baton-rouge` → `conductor-settings-local-toml`
- `iw-one-auth-ecosystem`: `port-au-prince` → `workbench-requirements`, `worcester` → `review-workbench`

**Remote-tracking refs pruned** across all 16 Github repos.

## Unmerged branches — left alone (need user decision)

- `spineworkspace-live` (24 unmerged): `ai-agent-platform`, `apps-web`, `chore/vercel-*`, `claude/*`, `cloudflare-skills-registry`, `code-base-review`, `codex/*`, `devin/*`, `docs/runtime-contract-*`, `feat/*`, `spineworkspace-spine-mcp`, `marketing-platform`, `platform-template-configuration`, `port/*`, `revert-139-*`, `review-pasted-files`, `supermemory-update*`, `vibe/*`
- `spineworkspace-ai-workspace` (14 unmerged): `dev`, `dev-consolidated-app`, `consolidation/*`, `internal-hub`, `v0/*`
- `spineworkspace-lg` (8 unmerged): `spineworkspace-workbench`, `marketing-refresh`, `preserve/amber-theme-redesign-2026-05`
- `iw-spine-network-mcp` (8 unmerged): `business-context-workbench`, `codex/coda-canvas-views`, `master`, `nirmalprince-*`

## Active model config (for IW agent)

- Provider: `openai-compatible` via HuggingFace
- Model: `Qwen/Qwen2.5-Coder-32B-Instruct`
- Base URL: `https://api-inference.huggingface.co/v1`

## Conductor model pool

- Default: `grok-4.5`
- Review: `mimo-v2.5-free`
- Available: `claude-sonnet-4.6`, `claude-opus-4.6`, `gemini-3.6-flash`, `gpt-oss-120b`

## MCP endpoint

`https://mcp.spineworkspace.com`, tenant `spineworkspace`

## Open cleanup items (low priority)

- `.zcompdump.*` — 25 stale shell completion caches (only latest needed)
- `.claude.json.tmp.57474.7d5f9dde359c` — orphaned temp
- `.zshrc.backup-2026-05-23`, `.zshrc.bak.*`, `.gitconfig.bak.*` — old backups
- v0-spineworkspace-core-engine: 535 Dependabot vulnerabilities (27 critical, 190 high, 266 moderate, 52 low) — needs triage

**Why:** Single source of truth for Mac workspace topology and what was cleaned.
**How to apply:** Before any new branch work, check if a similar branch already exists in the list above to avoid duplication.

Related: [[spine-bridge-architecture-2026-08-26]], [[session-log-2026-08-26]]
