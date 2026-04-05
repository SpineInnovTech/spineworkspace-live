# Integrating AI Context, MCP, and Python API with the Spine

> How the **No-Hallucination Library** (AI context), **MCP Connector**, and **Python Intelligence API** are used **along with the Spine** in IntegrateWise OS.

## Why all three exist — varied reasons

| Piece                        | Primary reason it exists                                                                                                                                         | What problem it solves                                                                                                                                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **No-Hallucination Library** | So AI (and humans) have a **single, versioned source of truth** for _what IntegrateWise is_ — product, architecture, flows, govern, URLs.                        | Stops AI from inventing or misstating the product; every meta-claim is traceable to llm.txt / context.json.                                                                                                                                            |
| **MCP Connector**            | So AI clients (Claude, Cursor, etc.) can **discover and invoke tools** in a standard way — query context, create tasks, trigger workflows, call Python analysis. | It is the _how_ AI interacts with the system (tool discovery + execution), not the _what_ the product is.                                                                                                                                              |
| **Python Intelligence**      | To run **Spine-shaped analysis** (recommendations, signals, agent logic) in the pipeline and on demand.                                                          | Adds analytical/reasoning capability; Python never stores domain data — Spine remains SSOT; all execution behind Govern/HITL/Act. **Wired only:** Normalizer, engine services (Think, Act, Intelligence), sometimes workflows (e.g. MCP tool via n8n). |

- **Library** = _grounding_ (read this to describe IntegrateWise correctly).
- **MCP Connector** = _gateway_ (use this to call tools that read/write through Spine and Govern).
- **Python Intelligence** = _analysis engine_ — wired **only** in **Normalizer**, **engine services** (Think, Act, Intelligence), and **sometimes workflows** (e.g. MCP tool via n8n); Spine-shaped input only.

---

## 1. No-Hallucination Library (AI context)

**What:** Static grounding files so AI answers from a single source of truth.  
**Where:** `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json` (see `public/NO_HALLUCINATION_LIBRARY.md`).

**With Spine:**

- **Library** = truth for **what IntegrateWise is** (product, layers, pipeline, govern, MCP URL).
- **Spine** = truth for **domain data** (accounts, deals, tickets, etc.).
- AI should use Library for meta-answers and Spine + evidence_refs for entity-level answers (no hallucination without citation).

**Differentiation — two spaces (not mixed):** AI accesses **consolidated memory after triage**, which becomes (or feeds) the **No-Hallucination Library + Session summaries**. That is the **curated space** — the only place AI reads from for Flow C context. The **rest** (raw sessions, un-triaged memories, working storage) is written into a **separate space** (`ai_sessions`, `ai_session_memories`, triage working data, etc.). The two spaces are **not mixed**: the Library + session summaries stay curated; raw and un-triaged data stays in the separate space so both remain distinct.

**Serving:** Deploy `public/` so these URLs work:  
`https://integratewise.ai/llm.txt`, `https://integratewise.ai/context.json`, `https://integratewise.ai/.well-known/ai-context.json`.  
The main app (e.g. Cloudflare Pages for integratewise.ai) serves them. The optional Ops Portal (apps/dev-portal) can also serve its own copy; production grounding should be the main app’s public/.

---

## 2. MCP Connector (tool gateway)

**What:** Model Context Protocol server exposing tools (query_context, create_task, trigger_workflow, analyze_with_python, etc.). Its reason for existing is **tool discovery and invocation** — so AI can act on the system in a standard way, not to describe the product.  
**Where:** n8n at `n8n.integratewise.online/mcp` (see `public/.well-known/ai-context.json`); tool definitions in `apps/dev-portal/mcp-server/` (Ops Portal repo area), wiring in `apps/dev-portal/MCP_WIRING.md`. Also `services/mcp-connector` (IntegrateWise Worker) for session capture and tool routing.

**With Spine:**

- **query_context** can return data derived from Spine (e.g. BFF/workspace APIs) if n8n workflows call Gateway/BFF with JWT and x-tenant-id.
- **create_task / trigger_workflow** can write to Spine-linked tables (e.g. actions, tasks) via backend APIs; keep approval (Govern) for any write.
- **analyze_with_python** calls the Python Intelligence API; see §3.
- MCP does **not** replace the Spine; it is an **AI-facing gateway** that should call Spine-backed services (Gateway → BFF / Intelligence / Pipeline) where appropriate.

**Wiring:** Configure Claude/Cursor to use `ai_integration.mcp_server` from `.well-known/ai-context.json`. n8n workflows implement each tool (webhook → HTTP to Gateway or Python API).

---

## 3. Python Intelligence API (analysis engine)

**What:** FastAPI service with agents (ChurnShield, SuccessPilot, DataSentinel, ArchitectIQ) and a **Spine-compatible** `/analyze` endpoint. Its reason for existing is **Spine-shaped analysis** — recommendations and signals — without Python ever being a source of truth.  
**Where:** Code in `apps/dev-portal/python-intelligence/` (Ops Portal repo area); deploy and set `PYTHON_INTELLIGENCE_URL` only in the services that are allowed to call it (see wiring rule below).

**Wiring rule — Python libraries only here:**  
Python is wired **only** as part of:

1. **Normalizer service** — After sectorize (stage 8), Normalizer calls `POST ${PYTHON_INTELLIGENCE_URL}/analyze` with a Spine-shaped payload. This is the primary pipeline integration.
2. **Engine services** — Think, Act, Intelligence (or other L3 engine Workers) may call Python endpoints when they need Spine-shaped analysis; env `PYTHON_INTELLIGENCE_URL` is set on those Workers.
3. **Workflows (sometimes)** — n8n or other workflow engines may invoke Python (e.g. MCP tool `analyze_with_python` implemented via a workflow that calls the Python API). Not every workflow uses Python; only where designed.

No other callers. Python is not exposed as a standalone product surface; it is a backend dependency of Normalizer, engine services, and (optionally) workflows.

**With Spine (already wired):**

- **Normalizer → Python:** `POST /analyze` with `signal_id`, `spine_id`, `workspace_id`, `domain_schema`, `hydration_bucket`, `entity_snapshot`, `recent_context`, `recent_knowledge`.
- Python returns `recommended_action`, `confidence`, `reasoning`, `requires_approval`, `auto_execute`.
- This feeds **signals and recommendations** that stay within the Govern/HITL/Act loop; all execution is approval-gated.

**Other endpoints (churn, health, quality, architecture):** Used only by **engine services** or **workflows** (e.g. MCP tool `analyze_with_python` via n8n). When calling with tenant/entity data, pass only Spine-derived or aggregated data; Spine remains SSOT.

**Env:** Set `PYTHON_INTELLIGENCE_URL` (and optionally `ENABLE_PYTHON_ANALYSIS=false`) on **Normalizer** and, if needed, on **engine service** Workers (Think, Act, Intelligence). Workflows use the same URL from their own config. CORS: allow only Gateway and engine service origins if Python is not called from the frontend.

---

## 4. Single picture

**Full canonical flow (inputs → Python placement → cognitive loop):** [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md).

```
INPUTS:  Flow A → Truth (Spine)  |  Flow B → Context → Spine linking → Truth  |  Flow C → Knowledge UI only (never Truth, never Entity 360)
                    ↓
         PYTHON INTELLIGENCE (Normalizer calls /analyze; runs before Entity 360, in normalization step)
                    ↓
COGNITIVE LOOP:  Spine + Context + Knowledge UI → Entity 360 → No-Hallucination Library (grounding) → Think → Governance → HITL → ACT | ADJUST → Pipeline re-ingest → REPEAT
```

**Rule:** All domain data lives in the Spine. The three pieces serve **varied reasons**: Library = grounding (meta); MCP Connector = gateway (tools); Python = analysis engine, wired **only** in Normalizer, engine services, and sometimes workflows (Spine-shaped in/out only). MCP and Python read from or write through the Spine and Govern gate.

---

## Check: Python Intelligence & No-Hallucination Library

**No-Hallucination Library**
| Item | Location | Status |
|------|----------|--------|
| Canonical files | `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json` | ✅ Present |
| Web app copy (SPA build) | `apps/web/public/llm.txt`, `context.json`, `.well-known/ai-context.json` | ✅ Present (Cloudflare Pages serves at /llm.txt, /context.json, /.well-known/ai-context.json) |
| Doc | `public/NO_HALLUCINATION_LIBRARY.md` | ✅ Edit root `public/` first, then copy to `apps/web/public/` |
| Discovery | `.well-known/ai-context.json` → `grounding_files` (human_readable, structured_context) | ✅ Points to integratewise.ai URLs |

**Python Intelligence (wired only: Normalizer, engine services, sometimes workflows)**
| Item | Location | Status |
|------|----------|--------|
| Service code | `apps/dev-portal/python-intelligence/main.py` | ✅ FastAPI; `POST /analyze` (SignalPayload → AnalysisResult) |
| Normalizer wiring | `services/normalizer/src/index.ts` → `callPythonIntelligence()` | ✅ Calls `PYTHON_INTELLIGENCE_URL/analyze` when `ENABLE_PYTHON_ANALYSIS` and URL set |
| Engine services | Think, Act, Intelligence Workers | May call Python when needed; set `PYTHON_INTELLIGENCE_URL` on those Workers if used |
| Workflows | n8n, MCP-triggered workflows (e.g. `analyze_with_python`) | Sometimes invoke Python; URL from workflow config |
| Env | `PYTHON_INTELLIGENCE_URL`, `ENABLE_PYTHON_ANALYSIS` on Normalizer (and engine Workers if used) | ✅ Normalizer wrangler default: `PYTHON_INTELLIGENCE_URL = "https://ai.integratewise.online"` |
| Contract | Payload: signal_id, spine_id, workspace_id, domain_schema, hydration_bucket, entity_snapshot, recent_context, recent_knowledge | ✅ Matches Python `SignalPayload` |
| Response | recommended_action, confidence, reasoning, requires_approval, auto_execute | ✅ Matches Python `AnalysisResult`; normalizer uses fallback when Python unavailable |

Both are in sync with the Spine model: Library = meta grounding; Python runs in the normalization step (before Entity 360), Spine-shaped in/out, Govern/HITL/Act for execution.

**Wiring (all connected):**

- **Library:** BFF `GET /api/v1/workspace/ai-context` returns discovery and grounding URLs. Brainstorm (Intelligence) system prompt injects No-Hallucination rule and Library base URL. `LIBRARY_BASE_URL` in BFF and Intelligence wrangler.
- **Python:** Wired **only** in Normalizer (pipeline), engine services (Think/Act/Intelligence when they call Python), and sometimes workflows (e.g. n8n implementing `analyze_with_python`). No direct frontend-to-Python requirement; any on-demand analysis goes through engine services or workflows.

---

## References

- **Canonical flow (inputs + Python + cognitive loop):** [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md)
- **No-Hallucination Library:** `public/NO_HALLUCINATION_LIBRARY.md`
- **Spine architecture:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`
- **MCP wiring:** `apps/dev-portal/MCP_WIRING.md`
- **Python API:** `apps/dev-portal/python-intelligence/README.md`
