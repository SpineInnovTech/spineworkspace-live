# Workbench Coverage Reconciliation

Generated: 2026-10-13T04:31:50.125Z

> Implementation authority = repository registry + runtime contracts. Excel catalog is a planning checklist, not a build spec. No view is generated to satisfy a count.

## Totals

- Catalog entries classified: **411**
- Registry truth: **239** components across **25** domain keys

### By kind

- shared-all-work: 13
- native-l1: 151
- proposed: 247

### By classification

- shared-capability: 13
- registered-only: 61
- implemented-unverified: 72
- alias: 18
- planned: 223
- blocked: 24

## Classification key

- **implemented-verified** — component exists AND a row carries positive runtime-proof evidence (currently zero: the workbook's Acceptance Tracker is all "Not Assessed"; verification is the live acceptance gate).
- **implemented-unverified** — a real component exists in the runtime registry; not runtime-proven (catalog itself claims no runtime verification).
- **registered-only** — routing key known to the runtime index but no registered component.
- **alias** — resolves to a canonical view via VIEW_ALIASES / domain alias (not a distinct page).
- **shared-capability** — the shared "All Work" entry (13, one per domain; not part of the 151).
- **blocked** — a documented product exception forbids the cataloged destination (see `blockedReason` per entry; sources: Coverage Summary "Important Exception" + "Routing & Exceptions").
- **planned** — proposed candidate with no registry/index presence (not generated).

## Native L1 baseline

- Native L1 entries (registry-backed split): implemented-unverified + registered-only + alias = **151** of **151** specified (151 baseline preserved).
