# Documentation Recovery & Consolidation Plan

**Status:** Evidence-based plan — no bulk restoration authorized by this document  
**Inventory date:** 2026-08-21  
**Scope:** Every file currently available under `docs/`, plus tracked documentation absent from the worktree  
**Decision required before mutation:** confirm the restoration source and preservation strategy for user-owned deleted files

## 1. Executive decision

Do **not** restore 740 deleted documentation paths wholesale. The tree contains overlapping canons, archived working material, generated/source assets, schema alternatives, and many historic plans. A bulk restore would recreate competing authority and could overwrite user-directed cleanup.

Instead, establish one recoverable architecture authority, inventory every artifact, assign a disposition, and restore only approved documents into an explicit active documentation set.

## 2. Inventory method and coverage

The inventory covered every currently present file path under `docs/` and classified file types, top-level ownership, navigation references, duplicate hashes, archive contents, document titles/first headings where extractable, SQL headers/object candidates, and HEAD/worktree availability.

| Inventory fact                           | Count / result                   | Meaning                                                                                                 |
| ---------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Present files under `docs/`              | **446**                          | Includes documentation, schemas, mockups, assets, office files, archives, and OS metadata.              |
| Present text-like files                  | **313**                          | Markdown, HTML, SQL, JSON, JavaScript/TypeScript, YAML, text.                                           |
| Present Markdown files                   | **22**                           | Most active narrative Markdown was deleted; new mapping package accounts for part of the remaining set. |
| Present SQL files                        | **226**                          | These are competing schema/migration candidates, not automatically executable migrations.               |
| Present documentation-site content pages | **14**                           | The live source set for the MkDocs navigation, excluding missing navigation targets.                    |
| Present role-workbench spreadsheets      | **13**                           | One master mapping plus 12 role packages. Treat as source artifacts pending a structured contract.      |
| Present archives                         | **3 ZIPs**                       | Contain recoverable architecture and historical supporting documents.                                   |
| Tracked docs absent from working tree    | **740**                          | User-owned deletion state; preserve unless explicitly approved for restoration.                         |
| Current docs modifications               | **13 modified**, **8 untracked** | Includes pre-existing work plus the newly created mapping package; not a clean baseline.                |
| Exact non-metadata duplicate assets      | **3 duplicate pairs**            | Two PNG architecture assets and `Presentation1.pdf` appear in both root/internal paths.                 |

### What “available” means

This plan distinguishes:

1. **Present worktree artifacts** — safe to inventory and assess now.
2. **Tracked-but-deleted documents** — recoverable from Git history but not present; do not treat them as active.
3. **Archive-contained documents** — recoverable candidates; do not extract into active paths without an authority decision.
4. **Binary/office/archive assets** — catalogued by type, metadata, manifests, and filename; they require a source-specific review before content can become authoritative text.

## 3. Current information architecture

| Class                                | Current locations                                                     | Assessment                                                                                   | Disposition direction                                    |
| ------------------------------------ | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Architecture authority and contracts | `architecture/`, `adr/`, `api/`                                       | Active narrative authority is missing; schemas and archives remain.                          | **Restore selectively, then consolidate.**               |
| Published developer docs             | `site/content/`, `mkdocs.yml`                                         | 14 pages are present; 5 configured navigation targets are missing.                           | **Repair navigation before publishing.**                 |
| Functional/evidence work             | `assessment/`                                                         | New mapping/evidence/test suite now forms a useful execution spine.                          | **KEEP and extend.**                                     |
| Frontend implementation guidance     | `frontend-v0/`                                                        | Earlier 15-document suite is deleted; new implementation guide remains.                      | **Restore only validated, non-duplicative sections.**    |
| Schema/migrations                    | `architecture/*.sql`, `domains/*/sql`, `internal/sql-migrations/`     | 226 files include multiple conflicting sequence namespaces and storage models.               | **SPLIT from prose; create a migration registry.**       |
| Role/domain packages                 | `domains/`, `specifications/surfaces/role-workbench-package/`         | Valuable source material, mostly JSON/SQL/XLSX rather than publication-ready docs.           | **ADAPT into structured role contracts.**                |
| Internal mockups/assets              | `internal/mockups/`, `assets/`, `landing-page/`, `l1-workbench-mock/` | Visual references—not product/runtime proof.                                                 | **MOVE/label as design evidence.**                       |
| Commercial/GTM/investor              | `commercial/`, `marketing/`, `gtm/`, `sales/`, `public/`              | Large narrative collection is mostly absent; surviving HTML/PPTX assets are source material. | **Archive first; rebuild a bounded public canon later.** |
| Operations/runbooks/deployment       | `operations/`, `runbooks/`, `deployment/`, `status/`                  | Mostly deleted; high risk of stale operational claims.                                       | **Restore only after live environment evidence.**        |
| Archives                             | `architecture/archive/`                                               | Contains multiple historical source sets and duplicate/older canons.                         | **KEEP read-only; never publish directly.**              |
| OS metadata                          | `.DS_Store` across 83 files                                           | Not documentation.                                                                           | **DELETE only in an approved cleanup change.**           |

## 4. Authority recovery finding

`AGENTS.md` points to `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`, but that path is absent from the working tree. All three archive ZIPs contain a file by that name:

| Archive                              | Candidate version | Date           | SHA-256                                                            | Assessment                                                                                       |
| ------------------------------------ | ----------------- | -------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `architecture/archive/Archive.zip`   | v2.1              | 2026-07-31     | `270c79515e8539090ddd8d00b41536da91cc41b034e08e4dcaf05451d3342010` | Older canonical candidate.                                                                       |
| `architecture/archive/Archive 2.zip` | v2.1              | 2026-07-31     | `ec8ecc8b2aa1ea3dc136542b1c184a9c474999cb4b925e61733dc0e7bd6b3a58` | Distinct archive candidate; do not assume equivalence from version alone.                        |
| `architecture/archive/Archive 3.zip` | **v2.2**          | **2026-08-06** | `772265b5332ddc1529a77f7a3193acd6d2e084da7fa2580975f4e409efe5b1bb` | Newest recoverable canonical candidate; says it contains the v1.1 Book-of-Record reconciliation. |

`Archive 3.zip` also contains `SYSTEM_ARCHITECTURE_CANONICAL.md` and `SPEC_AMENDMENTS_v1.md`, making it the most complete **candidate source pack**. It is not yet the active worktree authority, and must be approved/reconciled before extraction.

## 5. Documentation risks and blockers

| Priority | Blocker                                              | Evidence                                                                                                                                      | Impact                                                                              |
| -------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| P0       | Active architecture authority missing                | Declared source path absent; candidate exists only in archives.                                                                               | Every new architecture claim risks becoming a competing canon.                      |
| P0       | Published MkDocs navigation has five missing targets | `41-deployment`, `42-observability`, `50-troubleshooting`, `51-glossary`, `52-roadmap` are referenced but absent.                             | Docs build/navigation can fail or present broken links.                             |
| P0       | Schema execution authority is unclear                | Architecture schemas, 152 internal migrations, D1 migrations, Flow A migrations, and domain SQL coexist. Numeric prefixes repeat heavily.     | A naive migration runner can apply incompatible schemas or collide names.           |
| P1       | Storage authority remains unresolved                 | Current schema comments describe Neon/Postgres canonical truth and D1 bounded state, while other supplied material says D1 operational Spine. | Frontend/backend and data documentation cannot state storage truth unconditionally. |
| P1       | Worktree documentation state is intentionally dirty  | 740 tracked doc files are deleted; existing edits and untracked files exist.                                                                  | Bulk restore, rename, move, or cleanup would destroy user-owned work.               |
| P1       | Canonical/operational/design documentation is mixed  | Mockups, diagrams, office files, migration candidates, archives, and published pages share the `docs/` tree.                                  | Users cannot tell intent, source evidence, and runtime proof apart.                 |
| P2       | Duplicate binary assets                              | Duplicate PDF and two duplicate PNG pairs are present.                                                                                        | Repository bloat and ambiguous source path.                                         |
| P2       | Archive provenance is not yet registered             | Three archives carry overlapping documents and macOS metadata.                                                                                | Wrong historical version could be reinstated as authority.                          |

## 6. Target documentation model

```text
docs/
├── architecture/     # One active canon + immutable ADRs + contract maps
├── api/              # Versioned public/internal interface contracts
├── assessment/       # Evidence registers, audits, test suites, release evidence
├── runbooks/         # Live-validated operating procedures only
├── site/content/     # Public developer-doc source only
├── schema/           # Schema authority and generated registry; no ad hoc runners
├── domains/          # Domain-owned models/configs, linked to canonical contracts
├── design/           # Design intent and mockup references, clearly non-runtime
└── archive/          # Immutable source packs and their manifests
```

The target does not require moving existing files immediately. It is the classification map for approved, phased consolidation.

## 7. Execution plan

### Wave 0 — Freeze and prove the baseline

**Goal:** Make later documentation decisions reproducible without changing content.

1. Create a machine-readable manifest for all present files: path, type, size, hash, source class, and authority/disposition fields.
2. Create a parallel manifest for the 740 tracked-but-deleted paths, including Git blob SHA and last committed location.
3. Add an archive manifest: ZIP filename, entry, hash, version/date where declared, and duplicate lineage.
4. Exclude `.DS_Store` and generated artifacts from authority counts, but retain them in the inventory.

**Exit gate:** Approved manifest; no restoration, deletion, or path rewrite occurred.

### Wave 1 — Restore the architecture authority deliberately

**Goal:** Re-establish one active architecture authority.

1. Compare Archive 3 v2.2 canonical candidate with the current `AGENTS.md` constraints, current code, existing schemas, and the v2.1 candidates.
2. Produce a document-by-document disposition for archive content: `KEEP | MOVE | SPLIT | MERGE | DELETE | ADAPT`.
3. Obtain owner approval for the exact source archive, destination path, and whether restoration is historical or active.
4. Restore only `INTEGRATEWISE_ARCHITECTURE.md` plus any strictly required retained appendices; keep all other source material archived.
5. Update `AGENTS.md` only if the restored authority materially changes its derived rules.

**Exit gate:** `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md` is restored from a recorded hash, has a visible version/date, and every subordinate document links to it rather than declaring competing canon.

### Wave 2 — Repair the developer documentation surface

**Goal:** Make `mkdocs.yml` navigable and truthful.

1. Decide whether missing targets should be restored, rewritten, or removed from navigation.
2. Prioritize Deployment, Observability, Troubleshooting, Glossary, and Roadmap—the five broken targets.
3. Link each published page to a status/evidence classification; public docs must not claim unavailable runtime or provider functionality.
4. Build the docs site in a reproducible environment and run link checking.

**Exit gate:** All navigation targets resolve; build and link checks pass; no internal credential/topology details leak into public pages.

### Wave 3 — Establish schema and migration authority

**Goal:** Prevent incompatible database paths from being treated as one runnable migration chain.

1. Register each SQL artifact with target engine (Neon/Postgres, D1, unknown), source class, dependencies, tenant scope, and execution status.
2. Split migrations into distinct namespaces. Current duplicate numeric prefixes are valid only when isolated by explicit engine/lineage; otherwise they are a collision hazard.
3. Reconcile `CANONICAL_SPINE_SCHEMA.sql`, `TENANT_D1_OPERATIONAL_SCHEMA.sql`, `CONTROL_PLANE_SCHEMA_AMENDMENTS.sql`, internal migrations, domain schemas, and Flow A/D1 sets.
4. Approve a storage-authority ADR and a single migration runner/registry.
5. Add schema-lint, ordering, idempotency, tenant-isolation, and dry-run checks.

**Exit gate:** No SQL file is “runnable by implication”; each has a declared engine, lineage, and promotion status.

### Wave 4 — Consolidate product, frontend, and API contracts

**Goal:** Convert surviving role/workbench source assets into one coherent implementation contract.

1. Keep the existing frontend/backend mapping, request-path wiring, evidence register, and functional test suite as the execution spine.
2. Convert the 12 role spreadsheets plus master workbook into a normalized role/entity/projection/capability matrix.
3. Reconcile this matrix with Workbench routes, `@integratewise/projection-contracts`, public MCP tools, and Gateway route ownership.
4. Restore only the needed frontend-v0 documents as scoped implementation guides; merge duplicate concepts rather than reviving all 15 files.
5. Add traceability from each user primitive to API contract, policy, test ID, and runtime evidence.

**Exit gate:** Every user-visible surface has one owner, one projection/read contract, a command/governance path if it writes, and a test/evidence reference.

### Wave 5 — Rebuild operational and release documentation from evidence

**Goal:** Replace stale operational claims with verifiable runbooks.

1. Reconcile worker binding audit, deployment workflow, Pages/SSR model, environment isolation, and live Cloudflare state.
2. Create environment-specific runbooks only after executing their checks in the target environment.
3. Link release gates to functional tests `FWB-080`–`FWB-087` and capture trace/receipt/reconciliation evidence.
4. Archive obsolete status reports rather than presenting them as current deployment proof.

**Exit gate:** Runbooks have owner, reviewed date, tested environment, rollback, and evidence link.

### Wave 6 — Separate public, internal, and archival material

**Goal:** Prevent design/mock/commercial/internal content from acting as runtime documentation.

1. Label mockups, PPTX/XLSX/PDF, HTML presentations, and design assets as reference artifacts with source date and non-runtime status.
2. Retain commercial/GTM content in a separate editorial lifecycle; do not use it as architecture authority.
3. Publish only intended developer/product content from `site/content`; keep implementation audits, access patterns, binding names, and internal procedures out of public navigation.
4. Replace duplicate binary paths with one approved owner path plus references after explicit cleanup approval.

**Exit gate:** Every document has audience/visibility and lifecycle classification.

### Wave 7 — Enforce continuous documentation hygiene

**Goal:** Keep the repository from returning to a multi-canon state.

1. Add CI checks for broken MkDocs links, missing nav targets, duplicate title/slug, stale source references, and undocumented ADR supersession.
2. Add SQL registry validation and duplicate migration namespace checks.
3. Require docs PRs to state authority impact, runtime evidence impact, public/internal classification, and disposition of superseded content.
4. Run quarterly archive/release evidence review.

**Exit gate:** CI blocks new broken navigation, duplicate active canon, unregistered migrations, and unsupported runtime claims.

## 8. Immediate next ten documents/artifacts

These should be created or resolved first, in order:

1. `docs/assessment/DOCUMENTATION_MANIFEST.json` — **CREATED v1.1:** path, type, size, SHA-256, lifecycle, and authority-review fields; no authority claim.
2. `docs/architecture/ARCHITECTURE_SOURCE_RECOVERY_RECORD.md` — **CREATED:** candidate hashes and restoration blockers recorded.
3. `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md` — restore only after item 2 approval.
4. `docs/architecture/DOCUMENT_DISPOSITION_REGISTER.md` — **STARTED:** priority sources and artifact classes classified; expand to every tracked/archived document.
5. `docs/schema/SCHEMA_AND_MIGRATION_REGISTRY.md` — engine/lineage/execution registry.
6. `docs/adr/009-canonical-storage-authority.md` — **CREATED AS PROPOSED:** D1/Neon options and data-class decision matrix; decision remains open.
7. `docs/site/content/41-deployment.md` — rebuild or remove only with live evidence.
8. `docs/site/content/42-observability.md` — rebuild or remove only with live evidence.
9. `docs/site/content/50-troubleshooting.md`, `51-glossary.md`, `52-roadmap.md` — restore/rewrite/remove to eliminate broken navigation.
10. `docs/assessment/DOCUMENTATION_GOVERNANCE_CHECKLIST.md` — **CREATED AS PROPOSED:** CI/PR standard for the consolidated tree.

## 9. Explicit non-actions until approved

- Do not mass-restore the 740 deleted documents.
- Do not extract archive content into active paths merely because it is newer.
- Do not run any SQL file as a migration.
- Do not delete duplicate binary assets or `.DS_Store` files in this documentation program without explicit cleanup approval.
- Do not mark any configuration, mockup, static page, or archive record as deployed runtime evidence.

## 10. Current decision needed

Approve **Wave 0 plus Wave 1 source comparison** as read-only work, and choose whether `Archive 3.zip` is the candidate source pack to compare for restoring the missing v2.2 canonical architecture. No file restoration will occur until that decision is recorded.

## Package handoff

The complete planning, implementation, production-evidence, and source-recovery deliverables are grouped in [Frontend ↔ Backend Documentation Package](FRONTEND_BACKEND_DOCUMENTATION_PACKAGE.md).
