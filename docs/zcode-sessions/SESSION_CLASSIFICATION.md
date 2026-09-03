# Consolidated Session Log Vault

**Created:** 2026-08-26
**Purpose:** Single location holding raw session logs from every AI tool used across IntegrateWise work. Feeds the dev-Spine bootstrap (phase 2+ ingestion).

## What this is

A **copy** of session data from each tool. Originals remain untouched at their live tool locations so the tools keep working. This vault is the stable read source for ingestion; if a tool prunes its own history later, the copy here survives.

Secrets were excluded during copy (`auth.json`, `.env*`, `*.pem`, `*.key`, `credentials/`, `secrets/`, `tokens/`, caches). A post-copy filename sweep additionally caught and removed file-shaped secrets the directory excludes missed (`secrets.json`, `secrets.env*`, `credentials.json`, firebase-token scripts).

## Layout

| Directory | Source | Contains |
|---|---|---|
| `codex/` | `~/.codex/sessions` + `session_index.jsonl` | 340 Codex CLI sessions (~2.4 GB), JSONL transcripts |
| `kimi/kimi*` | `~/.kimi`, `.kimi-code`, `.kimi-work`, `.kimi-webbridge`, `.kimi_openclaw` | Kimi family sessions: `wire.jsonl` transcripts + `state.json` metadata |
| `opencode-server/` | `~/.local/share/opencode/{storage,snapshot,log,tool-output}` | OpenCode server sessions, snapshots, runtime logs (~678 MB) |
| `opencode-desktop/` | App Support `ai.opencode.desktop/{logs,Crashpad}` | Desktop run logs (main/renderer/network/crash per launch) + crashpad dumps. 1.1 GB Electron cache intentionally excluded. |
| `zcode/` | `~/.zcode/v2/sessions`, `cli/{rollout,db,log,artifacts,exec,memories}` | ZCode session transcripts, rollout logs, db state, artifacts, memories. Plugin/skill caches excluded. |
| `antigravity-brain/` | `~/.gemini/antigravity/brain` | Antigravity task plans and audits (`implementation_plan.md`, `repo_audit.md`, …) |
| `gstack/` | `~/.gstack/projects/*/decisions.*` | gstack project decision records |
| `documents-codex/` | `~/Documents/Codex/<date>/<task>/{work,outputs}` | **Task-level content only** (2026-07-30 → 2026-08-26): markdown plans, output reports, audit screenshots. Embedded repo-clone trees inside `work/` were deliberately skipped — they are duplicates of `~/Github` repos and contained most of the dead iCloud placeholders. See [UNMATERIALIZED.md](UNMATERIALIZED.md) for the 22 source files that could not be read (wedged iCloud File Provider; recoverable by opening in Finder once sync heals). |
| `documents-cline/` | `~/.cline/data` | Cline settings, MCP config, workspace state, session db (`secrets.json` excluded). `~/Documents/Cline/{Hooks,Rules,Workflows}` was empty. |
| `conductor/workspaces/` + `archived-contexts/` | `~/conductor` | Conductor session contexts for integratewise-live. `repos/` clones skipped as duplicates of `~/Github`. |
| `github-workspace/` | `~/Github/.{zcode,hermes,iw,claude,codex,devin}` | Workspace-level tool data; `.iw/logs` is 266 MB of IntegrateWise runtime logs. `intake-secrets/` excluded. |
| `downloads-docs/` | `~/Downloads` root documents | Classified into `canonical-numbered/` (22 specs), `chatgpt-exports/` (63), `pdf-specs/` (31), `docx-canonical/` (6), `zips/` (document packs + repo snapshots + debug bundles) — see [CLASSIFICATION.md](CLASSIFICATION.md) |
| `claude-scheduled/` | `~/Claude/Scheduled` | 4 scheduled-agent skill definitions (daily-briefing, marketing-heartbeat, content-ideas, market-watch) |

## Classification

Full class taxonomy and per-directory classification: [CLASSIFICATION.md](CLASSIFICATION.md).

## Relationship to dev-spine-staging phase 1

Phase 1 (`~/Library/CloudStorage/Dropbox/IntegrateWise/Memory/dev-spine-staging/phase1/`) holds the **deterministic index** over these same sources (340 codex + 32 kimi sessions, 33-project registry). This vault now provides the **raw material** those indexes point into, in one place — phase 2+ ingestion should read from here instead of chasing per-tool paths.

## Known caveats (carried from phase 1)

- Codex `first_user_prompt` often captures an `environment_context` wrapper, not a clean prompt.
- Kimi sessions carry no cwd → attributed as `kimi-user-<hash>` until an attribution rule is decided.
- Some project slugs are scratch/conversation artifacts (e.g. `referenced-chatgpt-conversation-*`, 76 sessions) pending a scratch-vs-real classification rule.

## Pending decisions for phase 2 (from phase 1 review)

1. Scratch-project classification rule.
2. Kimi cwd/attribution approach.
3. Whether codex first-prompt quality is acceptable for registry titles.
