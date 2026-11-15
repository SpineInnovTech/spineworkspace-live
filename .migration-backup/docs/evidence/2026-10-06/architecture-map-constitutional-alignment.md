# Architecture map constitutional alignment — 2026-10-06

**Trace:** SPINE-DOC  
**Status:** Proven locally (docs-only; no runtime deploy)

## What changed

Single mandatory architecture record for Spine InnovLabs / SpineWorkspace agents:

- `docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` (binding narrative §1–§15)
- `ADR-2026-10-06-03-mandatory-full-architecture-map.md`
- Supersession stub `07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES.md`
- Read-order wiring: `AGENTS.md`, `AGENT-OPERATING-CONTRACT.md`, `docs/canon/README.md`, root `README.md`, `ECOSYSTEM_MAP.md`, `01-SPINEWORKSPACE-OPERATING-MODEL.md`
- Gap register: **G-08** note + **G-22** (EffectiveConfig not at Worker boot)
- `STEP-BY-STEP-OPERATING-MAP` §2: EffectiveConfig supplies projection binding (not per-session YAML edit)

## Proof

```text
Proof: docs-only change; no runtime behavior affected
Proof: rg docs/ — no 08-FULL-ARCHITECTURE stale links
Boundary: Mintlify apps/docs nav may still list legacy 07-INGESTION path until site refresh
Evidence: this file
```

## Unproven

- Workers loading EffectiveConfig at boot (tracked G-22)
- Platform activation / ecosystem WIP from prior session (separate trace)
