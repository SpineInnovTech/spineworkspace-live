# Fabric + storage completion matrix

**Status:** OPERATING PROGRAM MAP — manages the **whole substrate**, not Discovery alone
**Authority:** [`ECOSYSTEM_MAP.md`](ECOSYSTEM_MAP.md), root [`ECOSYSTEM.md`](../../ECOSYSTEM.md), [`01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md`](01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md), [`CONFIGURATION-FABRIC-DOCTRINE.md`](CONFIGURATION-FABRIC-DOCTRINE.md)
**Evidence:** [`FABRIC-STORAGE-CODE-ALIGNMENT.md`](FABRIC-STORAGE-CODE-ALIGNMENT.md) (code anchors + gaps), [`TRACEABILITY.md`](../TRACEABILITY.md), [`CONFIGURATION-FABRIC-ALIGNMENT.md`](CONFIGURATION-FABRIC-ALIGNMENT.md), `pnpm run fabric:alignment-audit` → `docs/evidence/YYYY-MM-DD/fabric-storage-code-alignment.json`

## Doctrine (locked)

> **Discovery is one fabric among several.** It discovers and proposes the host ecosystem. **Capability Fabric** makes it semantically usable. **Spine** owns canonical business truth. **Memory Fabric** owns derived contextual continuity (L1–L4 non-authoritative; L5–L8 governed). **Knowledge / object / vector** stores preserve source material and retrieval structures. **Agent Home** owns temporary runtime state. **Fortress** owns durable audit evidence. **Configuration Fabric** defines how planes are assembled (`env_config_sha` + compiler), without becoming runtime truth.

**Do not manage the program as a single line:**

```text
D0 → D1 → D2 → …   (Discovery-only roadmap)
```

Manage **parallel workstreams** (below) with the same completion rubric.

## Storage substrate (reference)

```text
                         BUSINESS / HOST INPUT
                                  │
                 ┌────────────────┴────────────────┐
                 ▼                                 ▼
          Structured data                    Unstructured data
                 ▼                                 ▼
            SPINE FABRIC                       OBJECT STORE
        PostgreSQL canonical                   R2 / blobs
                 │                                 │
        Work · Entities · Goals/KPIs              Knowledge chunks
                 │                                 │
                 └──────────► CONTEXT PROJECTION ◄──┘
                              │
              Memory L1–L4 · Agent Home · Workbench/Twin
                              │
                    promotion → L5/L6 → Spine L7/L8
                              │
                         FORTRESS (audit)
```

Physical placement follows ADR storage authority (Neon Postgres + D1 edge + R2/KV/Vectorize); **logical** ownership is in the table below.

## Fabric / plane map

| Fabric / plane | Owns | Storage / authority |
| --- | --- | --- |
| **Configuration Fabric** | Bootstrap + env/deployment definitions | Git manifests → `env_config_sha` |
| **Discovery Fabric** | Host ecosystem discovery, proposed host profile | Candidates → `host_discovery_sha`; **non-authoritative** |
| **Capability Fabric** | Semantic capabilities + authorized bindings | Registry + resolver; discovery ≠ execution |
| **Spine Fabric** | Business Context, entities, Work, goals, KPIs, decisions, outcomes | **PostgreSQL canonical truth** (+ D1 projections per ADR) |
| **Memory Fabric** | L1–L4 contextual/working/episodic/semantic | Provider-backed; **non-authoritative** |
| **Spine-governed memory** | L5 evidence + L6 governed knowledge | Spine storage; promotion governed |
| **Canonical truth** | L7 business state + L8 reconciled truth | Spine-only governed writers |
| **Knowledge / Evidence** | Documents, chunks, source evidence, associations | Structured refs + object/chunk/vector stores |
| **Agent Home** | Twin/agent temporary working state | Scoped runtime; not org truth |
| **Fortress** | Approvals, traces, integrity, audit evidence | Append-oriented / tamper-evident |
| **Object / media** | Attachments, recordings, binaries | R2 / blob |
| **Semantic retrieval** | Embeddings, historical recall | Vector / AI Search |
| **Runtime substrate** | Queues, cache, streams, schedules, execution state | D1/KV/queues; **never canonical truth** |

## Completion rubric (every plane)

For each workstream row, score against:

| Column | Question |
| --- | --- |
| **DEFINED?** | Canon contract / ADR / package boundary exists |
| **IMPLEMENTED?** | Code + types + tests for the owned concern |
| **WIRED?** | Production path calls the implementation (not stub/bypass) |
| **AUTHORITATIVE?** | Runtime treats this plane as SSOT where doctrine says it should |
| **PERSISTED?** | Durable store matches doctrine (Postgres vs D1 vs R2 vs provider) |
| **TENANT-SCOPED?** | R20 / tenant_id on reads and writes |
| **PROVENANCE-SAFE?** | Hashes, audit fields, or promotion chain where required |
| **FAIL-CLOSED?** | Missing auth/config/capability denies; no silent fallback |
| **LIVE-PROVEN?** | Customer Zero / controlled beta trace with evidence artifact |
| **MIGRATION COMPLETE?** | Legacy dual-write or drift retired for this concern |

**Legend:** `Y` yes · `P` partial · `N` no · `—` not applicable · `B` blocked (named dependency)

Scores are **evidence-based snapshots**; update cells when proof lands (link evidence under `docs/evidence/`).

---

## Workstream matrix (code-audited 2026-10-06)

Auto-scored columns (DEFINED / IMPLEMENTED / WIRED / PERSISTED) from `pnpm run fabric:alignment-audit`. LIVE / MIGRATE / AUTH / FAIL-CLOSED remain manual — see [`FABRIC-STORAGE-CODE-ALIGNMENT.md`](FABRIC-STORAGE-CODE-ALIGNMENT.md).

| WS | Workstream | DEF | IMPL | WIRED | PERSIST | Code gap (headline) |
| --- | --- | --- | --- | --- | --- | --- |
| **A** | Configuration F0–F8 | Y | Y | **N** | P | No `services/**` EffectiveConfig consumer — shadow compile only |
| **B** | Discovery D0–D7 | Y | Y | **N** | P | Library-only; no gateway/pipeline importer |
| **C** | Capability Fabric | Y | Y | **Y**† | P | †Gateway only; **connector** lacks `resolveCapability` |
| **D** | Spine / Postgres | Y | Y | P | P | ~14 `spine-schema` import sites; Neon/workbench partial |
| **E** | Memory L1–L4 | Y | Y | P | P | context-fetch + continuity; no memory-fabric package |
| **F** | Promotion L5–L6 | Y | Y | P | P | memory-promoter + org_memory migrations; live journey open |
| **G** | Knowledge / retrieval | Y | Y | P | P | Vectorize bound; R2 gap only **EXPECTED_OWNER_BUT_DISABLED** (see JSON `r2BindingNotes`) |
| **H** | Agent Home | Y | Y | P | P | iw-agent-runtime tested; twin-orchestrator 0 tests |
| **I** | Fortress / audit | Y | Y | P | P | govern + proofs; no dedicated append-only store |
| **J** | Runtime infra | Y | Y | P | P | 42 wrangler configs; 30 with D1 |
| **K** | Projection / context | Y | Y | P | P | projection-loader + context-fetch; schema drift |

**Reading this table:** Discovery **D1** advances **B** only. It does **not** complete **D**, **E**, **G**, or **I**. Highest leverage is often **A (F2–F3 equivalence + capability feed)**, **D (Spine query/projection wiring)**, and **P0.6 runtime proof** in parallel — not automatic **D2**.

---

## Parallel workstreams (program backlog shape)

```text
A. Configuration Fabric     F0–F8
B. Discovery Fabric         D0–D7  (propose only until Govern/Spine bind)
C. Capability Fabric        binding · normalization · resolver · revocation
D. Spine / canonical        Postgres · Work · entities · KPIs · reconciliation · R20
E. Memory Fabric            L1–L4 adapters · recall · provider abstraction
F. Promotion / L5–L6        triage · govern · publish boundary
G. Knowledge / retrieval    R2 · chunks · embeddings · provenance
H. Agent Home               session · task · bounded continuity
I. Fortress                 approvals · traces · integrity · retention
J. Runtime infra            queues · outbox · DLQ · observability
K. Projection / context     assembly · Workbench · Twin hydration
```

## P1 implementation lanes (code-audit derived)

After [`FABRIC-STORAGE-CODE-ALIGNMENT.md`](FABRIC-STORAGE-CODE-ALIGNMENT.md) baseline lands, run **four parallel lanes** — not linear Discovery D2:

| Lane | Proof target |
| --- | --- |
| **A** | One service consumes `EffectiveConfig` + equivalence + rollback |
| **C** | Connector path → `resolveCapability` |
| **D** | One vertical Spine object → Postgres → projection → Workbench → reconcile |
| **G** | One vertical blob → metadata → chunk/vector → Context Assembly + citation |

Fortress/promotion (**F**, **I**) follow P1 vertical proofs.

## Sequencing rule

1. **Refresh** via `pnpm run fabric:alignment-audit` when scanner or wiring changes.
2. **Do not** expand Discovery **D2+** until P1 lane choice is explicit from audit gaps.
3. **Config authority migration** is one service at a time (legacy + compiled compare → equivalence → rollback → expand).
4. **Discovery D1** (#334) proceeds independently; it does not satisfy A/C/D/G.

## PR acceptance (alignment baseline)

```bash
pnpm run fabric:alignment-audit
```

> **FABRIC/STORAGE CODE ALIGNMENT BASELINE VERIFIED** — program sequencing is now derived from executable repo evidence across A–K, not from the active feature branch.

## Maintenance

- Owner: platform architecture + release control
- Update on: fabric PR merge, P0.6 certification milestone, storage ADR change
- Conflicts: founder canon > this matrix > implementation > generated audits
