# Architecture Document Disposition Register

**Status:** Initial register — expands during Wave 1  
**Date:** 2026-08-21  
**Allowed dispositions:** `KEEP | MOVE | SPLIT | MERGE | DELETE | ADAPT | DECIDE`

## Rules

- `KEEP` means authoritative in a clearly bounded scope; it does not make the document global canon.
- `MOVE` means the content belongs in another lifecycle/audience location.
- `SPLIT` separates architecture intent, implementation evidence, operations, or public content.
- `MERGE` absorbs non-conflicting material into one owner document, then archives the source.
- `DELETE` means remove only after explicit cleanup approval and recoverability confirmation.
- `ADAPT` means use as source material for a corrected document.
- `DECIDE` means a material authority choice blocks disposition.

## Priority authority set

| Document/artifact | Current state | Disposition | Destination / action | Reason |
| --- | --- | --- | --- | --- |
| `architecture/archive/Archive 3.zip::INTEGRATEWISE_ARCHITECTURE.md` | Archived v2.2 source | **KEEP** | Archive only; no longer a restoration candidate. | Superseded by the v1.1 manual, which resolves the storage contradiction it contains. |
| `architecture/archive/spine-workspace-canonical-manual-v1.1-2026-08-20.pdf` | Immutable restoration source | **KEEP** | Never edit. Authoritative for the ASCII figures that did not survive text extraction. | The source of active canon; its SHA-256 is recorded in the recovery record. |
| `architecture/INTEGRATEWISE_ARCHITECTURE.md` | **Active canon** | **KEEP** | The architecture SSOT at the path `AGENTS.md` declares. Amend only by ADR. | Restored 2026-08-21 under ADR 009. |
| `architecture/archive/Archive.zip::INTEGRATEWISE_ARCHITECTURE.md` | Archived v2.1 lineage | **KEEP** | Archive only. | Historical source and comparison baseline. |
| `architecture/archive/Archive 2.zip::INTEGRATEWISE_ARCHITECTURE.md` | Archived v2.1 lineage | **KEEP** | Archive only. | Distinct hash; preserve provenance. |
| `AGENTS.md` | Present, modified | **KEEP / ADAPT** | Keep as derived execution rules; the path it declares is now populated. Reconcile its Part I–VII section references against the restored document. | It declares the canonical path and repository invariants. |
| `architecture/CANONICAL_SPINE_SCHEMA.sql` | Present | **CORRECT** | Its header declares Neon canonical business truth, which §29 retires. Correct or retire it before it is used as an implementation reference (§29 consequence 6). | ADR 009 is decided; this file now contradicts active canon. |
| `architecture/TENANT_D1_OPERATIONAL_SCHEMA.sql` | Present | **KEEP** | Register under schema authority; it describes the substrate §29 freezes as the operational Spine. | Consistent with active canon. |
| `architecture/CONTROL_PLANE_SCHEMA_AMENDMENTS.sql` | Present | **DECIDE** | Register by engine, lineage, and owner. | Cannot be assumed executable without migration registry. |
| `architecture/FRONTEND_BACKEND_MAPPING.md` | New active implementation map | **KEEP** | Subordinate to restored canon. | Evidence-labelled surface-to-service contract. |
| `architecture/REQUEST_PATH_AND_SERVICE_WIRING.md` | New active wiring map | **KEEP** | Subordinate to restored canon; update with live deployment evidence. | Maps current source routes/bindings and drift. |
| `api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md` | New API contract | **KEEP** | Version with shared package contract. | Defines discovery/event/command boundary. |
| `assessment/FRONTEND_BACKEND_EVIDENCE_REGISTER.md` | New assessment | **KEEP** | Update per verification run. | Separates source, runtime, and blocker evidence. |
| `assessment/FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md` | New test specification | **KEEP** | Bind cases to automation/evidence. | Defines 68 functional release cases. |
| `adr/008-frontend-backend-mapping-authority.md` | Proposed ADR | **DECIDE** | Approve/revise now that canon is restored; check it against §29 before approving. | Cannot outrank restored architecture. |
| `adr/009-canonical-storage-authority.md` | **Accepted ADR** | **KEEP** | The storage authority decision of record. | Accepted 2026-08-21; unblocked restoration. |

## Published developer documentation

| Document group | Current state | Disposition | Action |
| --- | --- | --- | --- |
| `site/content/00`–`33` present pages | Present/modified | **ADAPT** | Verify every runtime claim, then publish through MkDocs. |
| `site/content/12-frontend-backend-mapping.md` | Present/new | **KEEP** | Public-safe summary linked to internal evidence. |
| `site/content/41-deployment.md` | Missing but referenced | **DECIDE** | Restore with live evidence, rewrite, or remove nav entry. |
| `site/content/42-observability.md` | Missing but referenced | **DECIDE** | Restore with live evidence, rewrite, or remove nav entry. |
| `site/content/50-troubleshooting.md` | Missing but referenced | **DECIDE** | Restore/rewrite against supported environments. |
| `site/content/51-glossary.md` | Missing but referenced | **ADAPT** | Rebuild from the restored canonical vocabulary ledger. |
| `site/content/52-roadmap.md` | Missing but referenced | **DECIDE** | Publish only approved roadmap scope; otherwise remove from public nav. |

## Schema and migration material

| Group | Present count/class | Disposition | Action |
| --- | --- | --- | --- |
| `internal/sql-migrations/*.sql` | 152 migration candidates | **SPLIT / DECIDE** | Register by engine and lineage; do not treat numeric prefix as one global sequence. |
| `domains/*/sql/**/*.sql` | Domain canonical/memory schemas | **ADAPT** | Normalize to the canonical entity/memory model after ADR 009. |
| `architecture/*.sql` | 3 architecture-level schemas | **DECIDE** | Use as authority inputs, not an automatic runner. |
| D1 migration set | Multiple versions and seeds | **SPLIT** | Isolate D1 lineage and environment-specific execution. |
| Flow A migration set | Postgres/Supabase/Neon-era material | **MOVE / ADAPT** | Preserve as lineage; promote only reconciled migrations to active registry. |

## Design, binary, and archive material

| Group | Disposition | Action |
| --- | --- | --- |
| `internal/mockups/*.html`, `l1-workbench-mock`, `final-architecture.html` | **MOVE** | Classify as design evidence with date/status; never runtime proof. |
| Role-workbench XLSX package | **ADAPT** | Convert to normalized role/entity/projection/capability matrix. |
| PPTX/PDF investor and architecture decks | **MOVE** | Commercial/design archive with source date and audience. |
| Duplicate PNG/PDF pairs | **DELETE** after approval | Select one owner path, update references, and remove duplicates only in cleanup wave. |
| Three architecture ZIPs | **KEEP** | Immutable lineage with archive manifest and hashes. |
| `.DS_Store` files | **DELETE** after approval | Non-document OS metadata; remove and ignore in a dedicated cleanup. |

## Deleted tracked documents

The 740 tracked-but-deleted documentation paths are assigned a default disposition of **DECIDE**. They remain deleted until their Git blob, archive lineage, authority impact, and overlap with active documents are reviewed. No individual deleted file inherits authority from its filename or previous location.

## Register completion criteria

Wave 1 is complete when every architecture/API/frontend/operations document—present, archived, or tracked-deleted—has:

- an exact source/blob/archive identifier;
- a single disposition;
- an owner and audience;
- an authority classification;
- an active/archive destination;
- supersession links where applicable; and
- an approval record for any restoration, deletion, or publication.
