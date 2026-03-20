# Workspace Audit — Orphaned and Legacy Items

> Deep audit of the monorepo for orphaned code, backup/legacy paths, unreferenced packages, and broken references.  
> **Related:** [REPO_STRUCTURE.md](REPO_STRUCTURE.md) (organization), [.cursor/rules/hard-rules-execution.mdc](../.cursor/rules/hard-rules-execution.mdc) (Rule 7: no orphaned code).

**Audit date:** March 2025

---

## 1. Summary

| Category                 | Finding                                                                                           | Action                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Backup / legacy dir**  | `apps/web/src.bak/` — full backup of `src/`; not imported by `src/`                               | Keep as documented backup; archive or delete when no unique value remains  |
| **Orphan files**         | `services/loader/src/pipeline.corrupted.bak`, `services/knowledge/server/src/routes/inbox.ts.old` | **Remove** (no references)                                                 |
| **Orphan package**       | `packages/db` — no workspace package depends on `@integratewise/db`                               | Document as optional/legacy; wire or remove when decided                   |
| **Orphan package**       | `packages/analytics` — no app/service depends on `@integratewise/analytics`                       | Document; only used in `src.bak` and connectors’ internal analytics        |
| **Orphan file**          | `packages/integratewise-mcp-tool-connector/src/index-new.ts` — never imported                     | **Removed** (alternate MCP entry; canonical is `index.ts`)                 |
| **Broken doc ref**       | `apps/web/src.bak/README.md` links to `docs/DUPLICATES_AUDIT.md`                                  | Doc does not exist — add stub or fix link                                  |
| **Packages not in deps** | `hub`, `os-ui` in packages/                                                                        | Not depended on by apps/web or main services; reference-only or future use |
| **Canonical package**    | `knowledge-bank-ui`                                                                                | Now formalized as the in-repo replacement for the former `integratewise-knowledge-bank` folder |

---

## 2. Backup and legacy paths

### 2.1 `apps/web/src.bak/`

- **Purpose:** Backup/legacy copy of `apps/web/src`. Canonical source is `apps/web/src/`.
- **Status:** No imports from `src/` into `src.bak/` or vice versa. Treated as backup only.
- **Doc:** `apps/web/src.bak/README.md` states backup-only and points to `docs/DUPLICATES_AUDIT.md` (missing — see §5).
- **Recommendation:** Per REPO_STRUCTURE.md, do not use for new work. Archive or delete when nothing unique is needed; before removal, promote any unique pieces (e.g. L2 views, analytics) into `src/` and update docs.

### 2.2 Other backup/old files

| Path                                                | Status                                              |
| --------------------------------------------------- | --------------------------------------------------- |
| `services/loader/src/pipeline.corrupted.bak`        | Orphan; no references. **Safe to delete.**          |
| `services/knowledge/server/src/routes/inbox.ts.old` | Old version; `inbox.ts` exists. **Safe to delete.** |

---

## 3. Orphan or unreferenced packages

### 3.1 `packages/db` (@integratewise/db)

- **Consumers:** No other workspace package lists `@integratewise/db` in dependencies.
- **Usage:** `packages/api` has its own `./db` (internal). `packages/lib/src/neon.ts` is deprecated and points callers to `@integratewise/db`; nothing in the repo actually uses the package.
- **Recommendation:** Either (a) add as dependency where a shared DB client is needed (e.g. a service), or (b) mark as deprecated and remove once no external use.

### 3.2 `packages/analytics` (@integratewise/analytics)

- **Consumers:** No app or service depends on it. Only referenced inside `apps/web/src.bak/` (e.g. `lib/analytics`, MarketingEvents) and in connectors’ own analytics (e.g. Google Analytics connector).
- **Recommendation:** Keep for future analytics wiring; or move used pieces into web and deprecate package. Document as “not yet wired in main app.”

### 3.3 `knowledge-bank-ui`, `hub`, `os-ui`

- **knowledge-bank-ui:** Canonical in-repo package for the former `integratewise-knowledge-bank` UI. It may still be reference/embeddable, but it is no longer an unlabeled loose source folder.
- **hub / os-ui:** Not listed as dependencies in `apps/web` or main services. Still reference or future-use packages.

---

## 4. Orphan files (single files)

| Path                                                         | Notes                                                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `packages/integratewise-mcp-tool-connector/src/index-new.ts` | Alternate MCP server (stdio); never imported. **Remove** if obsolete, or make canonical and remove old index. |

---

## 5. Broken or missing references

| Reference                  | Location                     | Issue                                                                                                            |
| -------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `docs/DUPLICATES_AUDIT.md` | `apps/web/src.bak/README.md` | File does not exist. Add a short stub at `docs/DUPLICATES_AUDIT.md` or change README to point to this audit doc. |

---

## 6. Services and gateway alignment

- **Gateway bindings** (wrangler): connector, pipeline, intelligence, knowledge, bff, l2, webhook-ingress. All match existing service directories.
- **Component services** (not bound, used by consolidated Workers): normalizer, spine-v2 (pipeline); think, act, govern, agents (intelligence); loader, mcp-connector, store, connector-sync (connector). All present under `services/`.
- **Internal (run inside Gateway):** admin, billing, tenants. All present.

No orphan services: every service dir is either bound from the gateway or used as a component of a consolidated Worker.

---

## 7. Deprecated but still referenced code

These are intentionally kept with deprecation notices; not orphans:

- `packages/connectors/src/orchestrator.ts` — deprecated in favor of pipeline worker.
- `packages/db/src/index.ts` — `createDb()` deprecated in favor of `createDbClient()`.
- `packages/lib/src/neon.ts` — deprecated; use Supabase/db.
- `packages/types` — deprecated type aliases (e.g. SpineTask) with “Use X instead” in JSDoc.
- Various `@deprecated` in apps/web/src.bak (e.g. UnifiedShell, OnboardingFlowNew).

---

## 8. Recommended actions

| Priority | Action                                                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **P0**   | ~~Delete `services/loader/src/pipeline.corrupted.bak` and `services/knowledge/server/src/routes/inbox.ts.old`.~~ **Done.**              |
| **P0**   | ~~Fix or add `docs/DUPLICATES_AUDIT.md` and update `apps/web/src.bak/README.md`.~~ **Done.**                                            |
| **P1**   | ~~Decide on `packages/integratewise-mcp-tool-connector/src/index-new.ts`.~~ **Done — removed;** canonical entry is `index.ts`.          |
| **P2**   | `packages/db` and `packages/analytics`: READMEs added documenting “no current workspace consumer”; wire when needed or deprecate later. |
| **P2**   | Plan for `apps/web/src.bak/`: promote any unique L2/analytics/admin code into `src/`, then archive or delete the tree.                  |

---

_Re-run or update this audit when adding new packages, services, or large refactors. Keep REPO_STRUCTURE.md and this doc in sync._
