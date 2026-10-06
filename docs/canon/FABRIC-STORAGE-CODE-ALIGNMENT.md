# Fabric + storage — code alignment

**Status:** EVIDENCE MAP — executable repo scan (not branch-local opinion)
**Regenerate:** `pnpm run fabric:alignment-audit` (writes + verifies pinned JSON)
**Machine output:** `docs/evidence/2026-10-06/fabric-storage-code-alignment.json`
**Program map:** [`FABRIC-STORAGE-COMPLETION-MATRIX.md`](FABRIC-STORAGE-COMPLETION-MATRIX.md)

> **FABRIC/STORAGE CODE ALIGNMENT BASELINE VERIFIED** when
> `pnpm run fabric:alignment-audit` succeeds (write + `--verify` against committed JSON).

Discovery D1 (#334) is **out of scope** here — it remains a narrow B-lane slice. This baseline drives **A–K** program sequencing.

---

## What the audit changes

| Finding | Code signal | Sequencing implication |
| --- | --- | --- |
| **A Config** | EffectiveConfig compiles; **0** `services/**` runtime consumers | Shadow configuration only — first **authority migration** is one service, not big-bang |
| **B Discovery** | Library + vitest; **0** service importers | D1 proof ≠ platform integration; do not auto-schedule D2 |
| **C Capability** | Gateway `resolveCapability`; connector **0** matches | Converge execution entry to semantic resolver |
| **D Spine** | `spine-schema` + Neon routes exist; adoption partial | Prove **one vertical journey**, not import count |
| **G Knowledge** | Vectorize in several services; R2 classified per service | Object-plane gap only where **EXPECTED_OWNER_BUT_DISABLED** |
| **J Runtime** | Many wrangler configs with D1 | Infrastructure breadth ≠ canonical truth |

---

## Four parallel P1 lanes (after baseline lands)

| Priority | Lane | Immediate proof target |
| --- | --- | --- |
| **P1** | **A** — Config runtime convergence | One real service consumes compiled `EffectiveConfig` with equivalence proof and safe rollback |
| **P1** | **C** — Capability convergence | Connector/execution entry uses `resolveCapability` (no parallel routing logic) |
| **P1** | **D** — Spine canonical persistence | One complete business object: observe → normalize → Postgres write → read → projection → Workbench → update → reconcile → refreshed projection |
| **P1** | **G** — Knowledge storage truth | One artifact: blob → metadata/provenance → chunk/vector → retrieval → Context Assembly with citation preserved |

**Fortress / promotion (F, I)** stay immediately behind P1 — authority without durable evidence is incomplete.

---

## Configuration Fabric — controlled migration (A)

Do **not** jump from `0` EffectiveConfig consumers to all services.

```text
legacy authority
      +
compiled EffectiveConfig
      ↓
comparison
      ↓
one service consumer
      ↓
runtime equivalence
      ↓
rollback proof
      ↓
expand service-by-service
```

That is the first **authority migration** for Configuration Fabric.

**Anchors:** `packages/config-fabric/`, `scripts/fabric-*.ts`, `.fabric/effective-config/`
**WIRED today:** **No** service Worker loads compiled artifacts (see JSON `A_configuration_fabric.metrics.runtimeConsumersInServices`).

---

## Discovery Fabric (B)

**Anchors:** `packages/discovery-fabric/`, `config/fabric/discovery/`
**WIRED today:** Library-only (`runDiscoveryAgent` not called from `services/` or `apps/`).
**Authority:** Correct — `PROPOSED` only; no Govern/Hermes in package.

---

## Capability Fabric (C)

**Anchors:** `packages/capability/src/resolver.ts`, `services/gateway/src/canonical-resolution.ts`
**Gap:** `services/connector` has no `resolveCapability` — dispatch may bypass Capability Fabric.

---

## Spine (D) — vertical proof, not import metrics

Avoid scoring D by `@spineworkspace/spine-schema` import count alone. Required proof path:

```text
external/source observation
→ normalize
→ canonical entity/work mapping
→ PostgreSQL Spine write
→ read
→ projection
→ Workbench
→ subsequent update
→ reconciliation
→ refreshed projection
```

**Anchors:** `sql-migrations/055_adaptive_spine_12x11_full.sql`, `services/pipeline/src/canonical/canonical-writer.ts`, `services/spine/src/neon-workbench.ts`, `apps/web/lib/projection-route-loader.ts`

---

## Knowledge (G) — vertical proof + R2 classification

Required proof path:

```text
document / attachment
→ R2/blob
→ Spine metadata + provenance
→ chunking
→ vector/index
→ retrieval
→ Context Assembly
→ source citation/reference preserved
```

### R2 wrangler notes (scanner)

The audit classifies each `wrangler.toml` R2-disabled comment as:

| Classification | Meaning |
| --- | --- |
| **EXPECTED_OWNER_BUT_DISABLED** | Doctrine or **code** expects blob binding (e.g. `knowledge`, `store` with `R2_BUCKET` in src) — account/plan blocks R2 |
| **INTENTIONALLY_NOT_OWNER** | Service documents no `FILES` / R2 use (e.g. gateway, continuity, connector) — **not** counted as object-plane gap |

See `workstreams.G_knowledge_retrieval.metrics.r2BindingNotes` in the JSON snapshot.

---

## Memory, Agent Home, Fortress, Runtime, Projection

| WS | Anchors | Code note |
| --- | --- | --- |
| **E** L1–L4 | `services/context-fetch/`, `services/continuity/` | D1 `org_memory` copies; no `packages/memory-fabric` |
| **F** L5–L6 | `services/pipeline/src/memory-promoter.ts` | Migrations `099`–`102`; live journey open (P0.6) |
| **H** Agent Home | `services/iw-agent-runtime/`, `services/twin-orchestrator/` | Runtime state; not canonical Spine |
| **I** Fortress | `services/govern/`, gateway workbench governed proofs | No single append-only Fortress worker |
| **J** Runtime | `services/*/wrangler.toml` | D1/Vectorize counts in JSON `wrangler` block |
| **K** Projection | `services/context-fetch/`, `packages/projection-engine/` | P0.1 wired; schema/catalog drift remains |

---

## Acceptance (this PR)

```bash
pnpm run fabric:alignment-audit
```

Equivalent to:

```bash
node scripts/fabric-storage-alignment-audit.mjs --write
node scripts/fabric-storage-alignment-audit.mjs --verify
```

The committed `docs/evidence/2026-10-06/fabric-storage-code-alignment.json` must match the scanner at this SHA.

**Acceptance line:**

> **FABRIC/STORAGE CODE ALIGNMENT BASELINE VERIFIED** — program sequencing is now derived from executable repo evidence across A–K, not from the active feature branch.

---

## Maintenance

1. Change scanner logic → run `pnpm run fabric:alignment-audit` → commit updated JSON in the same PR.
2. Change wiring only → re-run audit on `dev` after merge; diff JSON for drift signals.
3. Pick next implementation slice from **P1 lanes**, not Discovery semver alone.
