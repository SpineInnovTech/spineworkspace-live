# Workbench Coverage Reconciliation

Generated: 2026-10-13T04:15:50.510Z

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
- planned: 247

## Classification key

- **implemented-unverified** — a real component exists in the runtime registry; not runtime-proven (catalog itself claims no runtime verification).
- **registered-only** — routing key known to the runtime index but no registered component.
- **alias** — resolves to a canonical view via VIEW_ALIASES / domain alias (not a distinct page).
- **shared-capability** — the shared "All Work" entry (13, one per domain; not part of the 151).
- **planned** — proposed candidate with no registry/index presence (not generated).
