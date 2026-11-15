# ADR-2026-10-06-03 — Mandatory full architecture map (`07`)

**Status:** ACCEPTED — 2026-10-06

## Context

Agents and humans need one **Spine InnovLabs / SpineWorkspace** constitutional record for:

- Structured (Flow A) vs unstructured (Flow B) ingress
- Truth–context linking (bridge keys, evidence refs, projection merge)
- YAML configuration fabric (boot compile, dual SHA, discovery)
- Flow C (brainstorm sessions → triage → governance → promotion)
- Flow D before A/B/C; non-blocking My Work entry (lens → sign-in → work)
- Placement: configuration compiles **before** routing; failed compile stops the platform, not a person-facing setup wizard

Multiple operating-pack documents (`STEP-BY-STEP-OPERATING-MAP`, `FOUR-FLOWS-LINKING-AND-YAML-MAP`, `CONFIGURATION-PLACEMENT-AND-BOOT-ORDER`) and audits referenced the same model with partial overlap. Legacy canonical slot `07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES.md` was never populated in this repo tree at the depth required for agent continuity.

## Decision

1. **`docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`** is the **mandatory full ASCII architecture map**, subordinate only to `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`.
2. **Mandatory read order** for every implementation agent (after `00`):
   - `07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`
   - Then `docs/canon/README.md` and companions named in `07` §15–§16.
3. **Wire status** remains evidence in `07` §16 and `STEP-BY-STEP-OPERATING-MAP` §12; the map states **target** architecture. Implementation gaps (e.g. no Worker loads EffectiveConfig at boot yet) are tracked in `17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md` (**G-22**).
4. **Reserved filename** `07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES.md` is a **pointer stub** to `07-FULL-ARCHITECTURE-...`; do not maintain a second ingestion narrative.
5. **Slot `08-PROJECTION-UI-AND-CONTEXT-COMPOSITION.md`** remains reserved for projection/UI composition canon; not superseded by this ADR.

## Consequences

- `AGENTS.md`, `docs/agent-context/AGENT-OPERATING-CONTRACT.md`, `docs/canon/README.md`, root `README.md`, and `ECOSYSTEM_MAP.md` must list `07` in the required read path.
- New architecture prose that duplicates `07` should be merged into `07` or linked as a thin companion, not forked.
- Mintlify / legacy doc nav entries that still cite `07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES` should resolve to the stub or `07-FULL-ARCHITECTURE-...` when those sites are next updated.

## References

- `docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`
- `ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`
- `docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`
- `docs/evidence/` — fabric alignment audits (EffectiveConfig consumer gap)
