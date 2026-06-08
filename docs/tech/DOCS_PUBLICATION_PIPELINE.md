# IntegrateWise — Public Docs Publication Pipeline (docs.integratewise.ai)

> **Version:** 1.0 | **Date:** 2026-06-09 | **Status:** Canonical (design + doctrine)
> **Authority:** Nirmal (Founder)
> **Implements:** AGENTS.md "Connection 5 — Live → BrandDocumentations → integratewise-docs"
> **Companions:** `ARCHITECTURE_INDEX.md`, `MCP_ADK_ROUTING_SPINE_MEMORY_ARCHITECTURE.md`

---

## 1. Principle — Public docs are a governed projection, published via the pipeline

`docs.integratewise.ai` is **not** a freeform content repo. It is the approved,
public subset of org_memory, rendered through the same governed pipeline that
writes the Spine. The discipline is identical to Spine writes:

```
No agent (and no human) hand-publishes a public doc.
Content is PROPOSED → GOVERNED → PROMOTED → PROJECTED → PUBLISHED.
The Pipeline is the sole writer of the published projection.
```

This is why direct edits to `integratewise-docs/` are forbidden (its AGENTS.md
Hard Rule 1). The repo is an **output**, not an input.

---

## 2. The publication pipeline (end to end)

```
SOURCE (record of truth)
  org_memory WHERE governance_state = 'approved' | 'published'
  (D1 / Supabase fortress for promoted tenants; filesystem vault mirror)
        │
        ▼
SELECT (publishable subset)
  Filter: classification = public  AND  governance_state IN (approved, published)
  Exclude: internal, staging, rejected, superseded-without-replacement
        │
        ▼
TRANSFORM (services/pipeline — docs projection stage)
  • render org_memory entries → doc pages (frontmatter + body)
  • resolve lineage (supersedes / superseded_by) into version notes
  • sanitize: strip secrets, internal IDs, tenant data, PII
  • map to Document Manifest entry (slug, section, nav order)
        │
        ▼
PUBLISH (GitHub API → integratewise-docs)
  • Pipeline commits rendered pages to integratewise-docs via GitHub API
  • Updates IntegrateWise_Document_Manifest.md (the docs index)
  • Marks source org_memory entry governance_state = 'published'
        │
        ▼
BUILD & SERVE
  integratewise-docs static build → docs.integratewise.ai (Cloudflare)
```

> The transform/publish stages run inside `services/pipeline` (or a dedicated
> `docs-publish` consumer bound to it) so the **sole-writer** rule holds: the
> Pipeline is the only writer of both the Spine and the published doc projection.

---

## 3. Governance gate (same Triage Bot, public threshold)

```
PROPOSE    memory.propose with classification=public → proposals (D1)
GOVERN     Triage Bot scores. Public docs require:
             • governance_state = approved
             • classification = public
             • sanitization check PASSED (no secrets / PII / internal IDs)
           ≥ 0.85 auto-approve · 0.60–0.84 HITL (L2) · < 0.60 reject
PROMOTE    approved → eligible for projection
PUBLISH    Pipeline projects → integratewise-docs → docs.integratewise.ai
           → source entry flipped to governance_state = published
```

No public doc exists without a promoted, governed org_memory entry behind it.

---

## 4. No-archive + lineage (carried into public docs)

```
Public pages inherit the no-archive rule (D-2026-06-05-013):
  • active        → published and current
  • superseded    → replaced; old page shows "replaced by [X]" with lineage link
  • rejected      → never published
No archive tab. No hidden pages. Unpublishing requires a superseding entry or an
explicit governed takedown decision (logged with reason).
```

---

## 5. Update flow (how a public doc changes)

```
1. Edit happens at the SOURCE (org_memory), never in integratewise-docs.
2. Re-propose → Triage → approve.
3. Pipeline re-projects the page (new version; old version linked as lineage).
4. Manifest updated. Site rebuilds. docs.integratewise.ai reflects the change.

To align existing drifted public docs (v1.1 facts), use the promotion package:
  docs/promotions/ARCHITECTURE_ALIGNMENT_v1.1.md  → submit through Triage.
```

---

## 6. Invariants

```
• Pipeline is the sole writer of the published doc projection.
• integratewise-docs is an OUTPUT repo — never hand-edited.
• Every public page traces to an approved/published org_memory entry.
• Sanitization (secrets/PII/internal IDs) is a hard gate before publish.
• Document Manifest is the index; updated by the pipeline, not by hand.
• Same governance model as the Spine: propose → govern → promote → publish.
```

---

## 7. Build status

```
PENDING (Phase 4 — Docs):
  □ docs-publish projection stage in services/pipeline (org_memory → pages)
  □ GitHub API publish step (commit to integratewise-docs + Manifest update)
  □ sanitization gate (secrets/PII/internal-ID scrub) in transform
  □ governance_state lifecycle: approved → published flip on publish
  □ wire docs.integratewise.ai build to consume the projected output only
```

---

_Public docs are the approved public subset of org_memory, projected through the
Pipeline. Connect once, govern once, publish the truth. The repo is the output,
never the input._
