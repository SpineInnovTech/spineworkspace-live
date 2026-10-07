# WIP split classification — 2026-10-06

**Baseline before stash:** `dev` @ `463b3ba0b` (ahead of `origin/dev` by 1).  
**Stash:** `stash@{0}` — `wip-split-2026-10-06` (tracked + untracked; excludes `Open-AutoGLM/`).

## Lanes (do not mix in one commit)

| Lane | Branch (from plan) | Path scope |
| --- | --- | --- |
| **A — Canon** | `feat/docs-mandatory-07-map` | `07` map, ADR-03, ingestion stub, canon companions, read-order, architecture alignment evidence |
| **B — Release pin** | same PR as A | `RELEASE-CONTROL-VIEW-58e3cb394`, historical label on `f23c7fd1`, `TRACEABILITY`, preflight `release_sha` |
| **C — Marketing** | `feat/marketing-lens-doors` | `apps/marketing/**`, `docs/marketing/**`, marketing evidence |
| **D — Platform** | `feat/platform-activation-wip` | `apps/web/**` platform, activation, account-360, contracts |
| **E — Lens / estate** | `feat/estate-service-lens` | `packages/workbench-config` domain-estate, entry-hosts, projection-route-loader |

## Excluded from all lanes

`Open-AutoGLM/`, `.codex/`, `.chunk/`, chunk sidecar skills (unless explicitly scoped).

## Runtime order (wiring authority)

Boot: Git YAML → compile → `env_config_sha` → workers ready.  
Session: Authentication → Host connection → Discovery → Configuration apply → Spine ingest (Flows D/A/B/C) → Projections.
