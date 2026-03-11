# Workspace Duplicates Audit

> **Purpose:** Identify duplicate or overlapping files and content so the codebase stays single-source-of-truth and we avoid duplicates.

**Last run:** Manual audit after Adaptive Spine / docs-to-implementation work.

---

## 1. Duplicate or backup files (same name in two places)

### 1.1 `apps/web/src` vs `apps/web/src.bak`

These components exist in **both** `src/` and `src.bak/` (backup). Prefer **`src/`** as canonical; **`src.bak/`** is legacy/backup.

| File | In `src/` | In `src.bak/` | Recommendation |
|------|-----------|----------------|----------------|
| `components/spine/spine-client.tsx` | ✅ | ✅ | Use `src/` only; remove or archive `src.bak/` copy when safe. |
| `components/spine/domain-data-registry.ts` | ✅ | ✅ | Same. |
| `components/spine/types.ts` | ✅ | ✅ | Same. |
| `components/spine/readiness-bar.tsx` | ✅ | ✅ | Same. |
| `components/spine/page-header.tsx` | — | ✅ | Only in backup. |
| `components/spine/metric-card.tsx` | — | ✅ | Only in backup. |

**Action:** Do not edit the same logic in both trees. Treat `src/` as the only active path. Consider deleting `src.bak/` once you are sure nothing unique is needed from it, or add a README in `src.bak/` stating "Backup only; do not use for new work."

---

## 2. Overlapping or conflicting documentation

### 2.1 Spine data flow: two different descriptions

| Doc | Flow described | Status |
|-----|-----------------|--------|
| **docs/spine/SPINE_DATA_FLOW_ARCHITECTURE.md** | Loader (schema analysis + JSON) → **n8n** (Spine normalization + AI) → Store → Brainstorm | **Outdated.** Refers to n8n; current stack uses **Normalizer** (Cloudflare) and **8-stage pipeline** in Loader. |
| **docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md** | Connector → **Loader (8 stages)** → **Normalizer** → Spine → Intelligence | **Canonical.** Matches code: `services/loader` (8-stage), `services/normalizer`, spine-v2. |

**Recommendation:** Treat **SPINE_AS_FOUNDATION_ARCHITECTURE.md** as source of truth for data flow. Add a short deprecation note at the top of **docs/spine/SPINE_DATA_FLOW_ARCHITECTURE.md** pointing to SPINE_AS_FOUNDATION_ARCHITECTURE.md and stating the n8n flow is superseded by Loader (8-stage) → Normalizer → Spine.

### 2.2 Adaptive Spine: three docs, different roles

| Doc | Role | Overlap |
|-----|------|--------|
| **docs/ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md** | Step-by-step creation (DB, BFF, frontend) + ordered "Next Steps" checklist. | **Primary** for "what to do next" and creation flow. |
| **docs/deployment/ADAPTIVE_SPINE_GUIDE.md** | Conceptual: what is Adaptive Spine (L3), layers, promise. | Overlaps on "what is Adaptive Spine"; no implementation checklist. Keep for concept; link to CREATION_AND_NEXT_STEPS for steps. |
| **docs/deployment/ADAPTIVE_SPINE_DEPLOYMENT.md** | Deployment checklist / critique (Neon vs Supabase, bindings, etc.). | Different focus (ops/deploy). No duplicate checklist. |

**Recommendation:** No merge needed. Add one sentence in ADAPTIVE_SPINE_GUIDE.md: "For implementation steps and next actions, see [ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md](../ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md) and [DOCS_TO_IMPLEMENTATION.md](../DOCS_TO_IMPLEMENTATION.md)."

### 2.3 Implementation checklists (multiple places)

Several docs have "Implementation Checklist" or "Next Steps" sections. To avoid duplicate tracking:

| Doc | Section | Use |
|-----|---------|-----|
| **docs/DOCS_TO_IMPLEMENTATION.md** | §1 Implemented, §2 Not implemented, §3 Ordered checklist | **Single place** for "doc requirement → code location → status." All other checklists should **link here** or to SPINE_AS_FOUNDATION § Implementation Checklist. |
| **docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md** | § Implementation Checklist (Phase 1–5) | Canonical **Spine** checklist; DOCS_TO_IMPLEMENTATION maps it to files. |
| **docs/ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md** | §2 Next Steps (One by One) | Same order as DOCS_TO_IMPLEMENTATION §3; keep in sync or link: "See [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md) §3 for same list with implementation locations." |

**Recommendation:** Do not duplicate checklist items in new docs; link to DOCS_TO_IMPLEMENTATION or SPINE_AS_FOUNDATION.

---

## 3. Repeated narrative (intentional cross-refs)

The following **intentional** repeats are fine (they point to one canonical section):

- **"Every action from onboarding to daily sync must be Adaptive Spine–driven"** appears in:
  - SPINE_AS_FOUNDATION_ARCHITECTURE.md § Adaptive Spine End-to-End
  - ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md (rule at top)
  - DOCS_TO_IMPLEMENTATION.md (Adaptive Spine end-to-end callout)
- All point to **SPINE_AS_FOUNDATION_ARCHITECTURE.md § "Adaptive Spine End-to-End"** for the 12-step chain. No dedup needed; keep as cross-references.

---

## 4. Summary

| Category | Finding | Action |
|----------|---------|--------|
| **Code** | `src/` vs `src.bak/` duplicate Spine components | Use only `src/`; treat `src.bak/` as backup; consider README or eventual removal. |
| **Spine data flow** | SPINE_DATA_FLOW_ARCHITECTURE (n8n) vs SPINE_AS_FOUNDATION (Loader→Normalizer) | Add deprecation note in SPINE_DATA_FLOW_ARCHITECTURE; SPINE_AS_FOUNDATION = canonical. |
| **Adaptive Spine** | GUIDE vs CREATION_AND_NEXT_STEPS vs DEPLOYMENT | Different roles; add one cross-link from GUIDE to CREATION_AND_NEXT_STEPS and DOCS_TO_IMPLEMENTATION. |
| **Checklists** | Many "Implementation Checklist" / "Next Steps" across docs | Use DOCS_TO_IMPLEMENTATION §1–3 as single map; other docs link to it. |
| **Onboarding→daily sync** | Repeated in 3 docs | Intentional; all point to SPINE_AS_FOUNDATION § Adaptive Spine End-to-End. |

---

*Update this audit when adding new Spine/Adaptive docs or when consolidating src.bak.*
