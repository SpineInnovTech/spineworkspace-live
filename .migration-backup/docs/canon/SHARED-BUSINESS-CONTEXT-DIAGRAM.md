# Shared Business Context — Canonical Diagram Labels

**Status:** OPERATIONAL MAP — agent- and pitch-facing label contract  
**Authority:** Founder Canon > `docs/canonical/18-CANONICAL-GLOSSARY.md` > this note  
**Purpose:** Freeze diagram vocabulary so Spine is never mistaken for the CRM, ledger, or ticket system.

---

## Hazard

In this market, **"truth"** is heard as **"we own the record."** SpineWorkspace does **not** replace source systems. External tools remain authoritative for the domains they own. The Spine holds the **shared business context** both the human and Twin work from — entities, relationships, events, metrics, commitments, lifecycle, and decisions — assembled, governed, and projected.

Use **Shared Business Context** or **Context** on any graph, deck, or agent-facing doc others will read. Do **not** label the Spine column **operational truth**, **source of record**, or **canonical truth** in external materials.

Internal code identifiers and historical founder prose may still say "truth" in bounded verification senses (e.g. reconciled outcome). That is not permission to pitch the Spine as the company's brain or system of record.

---

## Canonical column model

```text
┌─────────────────────────────────────────────────────────────────────────┐
│  EXTERNAL TOOLS (CRM · ledger · tickets · repos · comms · …)            │
│  Own their data · remain authoritative for their domains                │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ ingest · observe · reconcile
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  SHARED BUSINESS CONTEXT (Spine / Business Context Spine)               │
│  Entities · relationships · events · metrics · commitments · lifecycle  │
│  · decisions · bridge keys · governed promotion only                    │
└───────────────┬─────────────────────────────┬───────────────────────────┘
                │                             │
                ▼                             ▼
┌───────────────────────────┐   ┌───────────────────────────────────────┐
│  KNOWLEDGE & EVIDENCE       │   │  MEMORY & CONTINUITY (separate rooms) │
│  Beside context · provenance│   │  Personal · AI continuity · org memory│
│  · verification artifacts │   │  Never silently replaces context      │
└───────────────────────────┘   └───────────────────────────────────────┘
                                │
                                ▼ authorized projections
┌─────────────────────────────────────────────────────────────────────────┐
│  HUMAN WORKBENCH + TWIN                                                 │
│  Same context picture · different continuity boundaries                   │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ propose → govern → approve → execute
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  WRITE-BACK LOOP (only after approval)                                  │
│  Source application → observe outcome → re-ingest → refresh workbench │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Three bands (Pipeline / Spine schema)

| Band label (use this) | Holds | Does not hold |
| --------------------- | ----- | ------------- |
| **Shared Business Context** | Normalized entities, events, metrics, commitments, lifecycle, decisions | Provider credentials, raw connector payloads |
| **Knowledge & Evidence** | Documents, citations, verification artifacts, provenance | Authoritative CRM rows |
| **Memory & Continuity** | Personal continuity, AI session continuity, promoted org memory | Ungoverned business state |

Retired band label: ~~Operational Truth~~ → **Shared Business Context**.

---

## Agent checklist

Before publishing a diagram or deck slide:

1. Is the center column labeled **Shared Business Context** (or **Context**), not "truth"?
2. Are external tools shown **owning** their data?
3. Are Knowledge/Evidence and Memory/Continuity in **separate** boxes?
4. Does the loop show **approve → execute → re-ingest → refresh**, not silent write-through?

If any answer is no, fix the label before the next agent or pitch reuses the graph.
