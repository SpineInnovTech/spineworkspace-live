# Spine-Based End-to-End Flow — Landing to Every Feature

> Single reference for **inputs feeding truth**, **Python Intelligence** placement, and the **cognitive loop**.  
> **Canonical architecture:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Layers:** [ARCHITECTURE.md](ARCHITECTURE.md) | **Wiring:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)

---

## Canonical diagram: inputs → truth → cognitive loop

### INPUTS (feeding Truth)

```
Flow A  →  TRUTH (Spine)
Flow B  →  CONTEXT  →  Spine linking  →  Truth
Flow C  →  KNOWLEDGE UI only  (never Truth, never Entity 360)
```

### Python Intelligence (before Entity 360)

```
                    ↓
         ┌──────────────────────┐
         │  PYTHON INTELLIGENCE  │  ← "Glowing Pancake" (dev-portal)
         │  Normalizer calls     │     Normalizer sends Spine-shaped payload
         │  /analyze endpoint    │     → recommendations flow into pipeline
         └──────────┬────────────┘     (this runs BEFORE Entity 360 — in the
                    ↓                  normalization step, not in the loop itself)
                    ↓
```

Python Intelligence runs in the **normalization step**, not in the cognitive loop. Normalizer sends a Spine-shaped payload to the `/analyze` endpoint; recommendations flow into the pipeline and thus into Spine/Govern/Act — but **before** Entity 360 is built.  

**Wiring:** Python libraries are wired **only** in the **Normalizer**, **engine services** (Think, Act, Intelligence), and **sometimes workflows** (e.g. n8n, MCP `analyze_with_python`). No other callers; Python is not a standalone product surface. Full wiring rule and env: [INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md](INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md) §3.

### COGNITIVE LOOP

```
1. Spine (Truth) + Context + Knowledge UI
              ↓
2. ENTITY 360   ← read-only; Flow A + B only; never writes
              ↓
3. NO-HALLUCINATION LIBRARY   ← AI reads for grounding during Think
   (llm.txt, ai-context.json, .well-known — Spine meta, read-only)
              ↓
4. THINK ENGINE   ← AI Insights + action_proposals + Python recommendations
              ↓
5. GOVERNANCE   ← hard gate (policy, audit log, correlation_id) — BEFORE HITL
              ↓
6. HITL   ← human review
      ↙              ↘
7. ACT                ADJUST
   (Cognitive Twin     (decision_memory,
   + connected tools   rejection_feedback
   via integrations)   → signals back to Think)
      ↓
8. Pipeline re-ingest  →  Spine updated  →  REPEAT
```

### AVAILABLE THROUGHOUT

- **Evidence / Audit** — logged at every step (not a single loop step).
- **Knowledge UI** — AI session persistence (Flow C), read by Think.

---

## Truth boundary rule

**Only Flows A and B can update the Spine. Flow C never updates the Spine.**

| Flow | Feeds | Role |
|------|--------|------|
| **Flow A** | Spine (Truth) | Structured truth |
| **Flow B** | Context → Spine linking → Truth | Evidence linking |
| **Flow C** | Knowledge UI only | AI knowledge; never Truth, never Entity 360 |

---

## Three-flow summary

| Flow | Name | Where it goes |
|------|------|----------------|
| **Flow A** | Structured Truth | Connector → Loader → Normalizer → **Spine** → Entity 360 |
| **Flow B** | Evidence Linking | Loader → **Context** → Spine linking → **Spine** → Entity 360 |
| **Flow C** | AI Knowledge | AI Chat → Session Memory → **Knowledge UI** only (never Spine, never Entity 360) |

**Entity 360** = read-only aggregate of Spine + Context + Signals (Flow A + B only). **REPEAT** is driven by structured data (Pipeline → Spine); no agents in the repeat loop. Twin Agent and connected tools are in **ACT** only.

---

## References

- **No-Hallucination Library:** `public/NO_HALLUCINATION_LIBRARY.md`; `apps/web/public/llm.txt`, `context.json`, `.well-known/ai-context.json`
- **Python Intelligence:** dev-portal (Glowing Pancake); Normalizer → `/analyze` with Spine-shaped payload. **Wiring:** only Normalizer, engine services (Think, Act, Intelligence), sometimes workflows — [INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md](INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md) §3.
- **Wiring (MCP, Accelerators, Library):** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §3
