# Release Control View — `58e3cb394` (6 October 2026)

**Status:** **Current release-control pin** for continuity + certification posture (supersedes `f23c7fd1` as the active SHA).

**Pinned revision:** [`58e3cb394`](https://github.com/SpineInnovLabs/spineworkspace-live/commit/58e3cb394ffadf61edf019dc60e26367375fd5e2) — `origin/main` as of master plan adoption, 6 October 2026.

**Historical assessment baseline (2 October 2026):** [`RELEASE-CONTROL-VIEW-f23c7fd1.md`](./RELEASE-CONTROL-VIEW-f23c7fd1.md) — **Historical**; gap counts and closure narrative at `f23c7fd1` remain lineage evidence only.

**Posture:** Customer Zero / Controlled Beta — **not release-ready** until P0.6 C00–C14 and traceability vocabulary are satisfied at this pin (same closure themes as the October assessment; code on `main` may be ahead of the assessment snapshot).

---

## Gap registers (separate tables — do not merge)

| Register | ID space | Authority |
| --- | --- | --- |
| **Continuity / runtime assessment** | G01–G54 | [`SpineWorkspace_Gap_Register.csv`](./SpineWorkspace_Gap_Register.csv), assessment report in same folder |
| **Platform structure / implementation** | G-01–G-22 | [`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../../canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) |

**Explicit non-equivalence:** assessment **G22** (Neon canonical write atomicity) ≠ canonical **G-22** (EffectiveConfig loaded at Gateway boot before routing).

---

## Session runtime order (wiring backlog)

After platform boot (YAML compile → `env_config_sha`):

1. Authentication (Descope, One Access)
2. Host connection (signed estate, capability reference)
3. Discovery (background)
4. Configuration apply (compiled EffectiveConfig)
5. Tool data → Spine (Flow D → A/B/C)
6. Projections → frontend (authorized context-fetch only)

Detail: [`docs/canon/STEP-BY-STEP-OPERATING-MAP.md`](../../canon/STEP-BY-STEP-OPERATING-MAP.md), master plan appendix in [`docs/evidence/2026-10-06/SpineWorkspace-Master-Plan.md`](../2026-10-06/SpineWorkspace-Master-Plan.md).

---

## Linked control artifacts

| Artifact | Field / link |
| --- | --- |
| Traceability map | [`docs/TRACEABILITY.md`](../../TRACEABILITY.md) — release pin section |
| P0.6 pre-flight | [`P0-6-PREFLIGHT-FREEZE.yaml`](./P0-6-PREFLIGHT-FREEZE.yaml) — `release_sha` |
| Architecture map | [`docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) |
| Constitutional alignment evidence | [`docs/evidence/2026-10-06/architecture-map-constitutional-alignment.md`](../2026-10-06/architecture-map-constitutional-alignment.md) |

---

## One-sentence verdict at this pin

SpineWorkspace at `58e3cb394` carries the mandatory full architecture map and updated read order; release certification still depends on closing runtime proof and authority paths documented in P0.6 — not on inventing a second architecture document.
