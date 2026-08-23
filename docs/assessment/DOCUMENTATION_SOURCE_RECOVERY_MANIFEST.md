# Documentation Source Recovery Manifest

**Status:** Read-only source-recovery package  
**Purpose:** Record recoverable documentation candidates without treating them as active or restoring them.

## Worktree and history snapshot

| Category                          | Count                 | Handling                                                                      |
| --------------------------------- | --------------------- | ----------------------------------------------------------------------------- |
| Present paths under `docs/`       | 446                   | Inventory/classify; preserve current files.                                   |
| Present text-like files           | 313                   | Extract title/header/role metadata; deeper review by source class.            |
| Present SQL artifacts             | 226                   | Register by engine/lineage before any execution.                              |
| Tracked docs absent from worktree | 740                   | User-owned deletion state; do not restore in bulk.                            |
| Worktree-only current docs paths  | 115 at inventory time | Includes source artifacts/new work; require manifest review before promotion. |

## Archive candidate registry

| Archive                                   | Canonical candidate | Declared version/date | SHA-256 of candidate `INTEGRATEWISE_ARCHITECTURE.md`               | Recovery status                                 |
| ----------------------------------------- | ------------------- | --------------------- | ------------------------------------------------------------------ | ----------------------------------------------- |
| `docs/architecture/archive/Archive.zip`   | Present             | v2.1 / 2026-07-31     | `270c79515e8539090ddd8d00b41536da91cc41b034e08e4dcaf05451d3342010` | Historical candidate only.                      |
| `docs/architecture/archive/Archive 2.zip` | Present             | v2.1 / 2026-07-31     | `ec8ecc8b2aa1ea3dc136542b1c184a9c474999cb4b925e61733dc0e7bd6b3a58` | Historical candidate only.                      |
| `docs/architecture/archive/Archive 3.zip` | Present             | v2.2 / 2026-08-06     | `772265b5332ddc1529a77f7a3193acd6d2e084da7fa2580975f4e409efe5b1bb` | Newest candidate; comparison/approval required. |

## Archive 3 high-value candidates

| Candidate                                            | Intended use in recovery review                           | Default disposition pending review          |
| ---------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------- |
| `INTEGRATEWISE_ARCHITECTURE.md`                      | Re-establish the missing declared architecture authority. | **COMPARE → APPROVE → RESTORE selectively** |
| `SYSTEM_ARCHITECTURE_CANONICAL.md`                   | Compare against primary canon; avoid parallel authority.  | **MERGE/ARCHIVE**                           |
| `SPEC_AMENDMENTS_v1.md`                              | Identify retained implementation amendments.              | **ADAPT**                                   |
| `FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md`        | Reconcile with shared projection/discovery contract.      | **MERGE/ADAPT**                             |
| `WORKBENCH_INTERACTION_CONTRACT.md`                  | Reconcile with current frontend/backend mapping.          | **MERGE/ADAPT**                             |
| `CANONICAL_SPINE_SCHEMA_FOUNDATION.md`               | Compare with current schemas and storage ADR.             | **COMPARE; do not execute**                 |
| `GOVERNED_EXECUTION_RUNTIME.md`                      | Reconcile with Hermes/governance functional tests.        | **MERGE/ADAPT**                             |
| `CAPABILITY_EXECUTION_EVIDENCE_MATRIX_2026-08-13.md` | Historical evidence baseline.                             | **ARCHIVE with evidence date**              |

## Recovery rules

1. A candidate must have path, source archive, content hash, declared date/version, owner, authority rank, and disposition before extraction.
2. Restoring a file requires explicit approval of its exact source hash and destination path.
3. Restored authority documents must reference the source-recovery record and supersede or classify competing documents.
4. Source archives remain immutable. Never edit an archive to make it match the active worktree.
5. Duplicates, .DS_Store files, mockups, and office assets are catalogued but not silently deleted/moved.
6. No archive or historical documentation proves a deployed runtime without current environment evidence.

## Next manifest deliverable

Generate `DOCUMENTATION_MANIFEST.json` only after selecting a stable source branch/commit and preserving the current working-tree inventory. Its required fields are:

```json
{
  "path": "docs/example.md",
  "presence": "present | deleted-from-worktree | archive-only",
  "sha256": "…",
  "source": "worktree | git-head | archive-3",
  "format": "markdown | sql | html | asset | office | archive",
  "audience": "public | internal | archive | unknown",
  "authority": "canonical | contract | implementation | evidence | design | historical | unknown",
  "disposition": "KEEP | MOVE | SPLIT | MERGE | DELETE | ADAPT | REVIEW",
  "owner": "unassigned",
  "notes": ""
}
```

The manifest-generation phase remains read-only until the owner approves restoration or cleanup targets.
