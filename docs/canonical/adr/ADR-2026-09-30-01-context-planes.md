# ADR-2026-09-30-01 — Context planes: Spine is governed operational context, Supermemory is historical/episodic context

**Status:** ACCEPTED — 2026-09-30
**Authority:** Founder decision (2026-09-30). "Spine is not 'truth.' Spine is context."
**Related:** [ADR-2026-09-15-01](./ADR-2026-09-15-01-physical-storage-authority.md) (record-to-store map), [ADR-2026-09-16-01](./ADR-2026-09-16-01-org-memory-authority.md) (org memory lifecycle)

## Context

The platform has accumulated language drift calling Spine a "source of truth"
or "single source of truth." That framing misstates the architecture: external
systems own their records; Spine assembles normalized, linked, governed
operational context from them. With the onboarding of Supermemory as the
historical/continuity memory plane (corpus seeded under `iw_spine`), the
planes need a clean canonical boundary.

## Decision

Four context/authority planes, strictly separated:

```text
External systems
  = source authority — they own the underlying records

Spine
  = governed operational business context — normalized, linked, current
    Business Context across systems, relationships, signals, work,
    permissions, and evidence

Supermemory (tag `iw_spine` / `user_{id}`)
  = historical / episodic / conversational / continuity context —
    sessions, decisions, patterns, longer-lived narrative around work

Twin / Workbench
  = consumers of both context planes
```

**Canonical statement:**

> Spine is the governed contextual operating layer that assembles current
> business context across systems, relationships, signals, work, permissions,
> and evidence. It does not replace the authoritative systems that own the
> underlying records.

Supermemory retains the longer-lived historical context around decisions,
sessions, patterns, and continuity — it complements Spine; it never holds
operational authority and never supersedes `org_memory`'s governed
organizational-memory lifecycle.

## Consequences

- Language: stop calling Spine a "truth store"; it is the context layer.
- `org_memory` (D1 edge) remains the governed organizational-memory authority
  per ADR-2026-09-16-01. Supermemory holds episodic history, not governed
  org-memory records.
- The `iw_spine` Supermemory corpus (session summaries, iw-spine-memory,
  `.devin/memory`) is historical context — readable by Twin/Workbench for
  recall, never a gate for operational writes.
- Supermemory writes happen via `iw-spine-memory/bin/supermemory-sync.py`,
  wired into `spine-session-sync.sh` — the same session-sync lane, not a
  new pipeline.
