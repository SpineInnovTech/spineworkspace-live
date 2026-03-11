# Integrating AI Context, MCP, and Python API with the Spine

> How the **No-Hallucination Library** (AI context), **MCP server**, and **Python Intelligence API** are used **along with the Spine** in IntegrateWise OS.

## 1. No-Hallucination Library (AI context)

**What:** Static grounding files so AI answers from a single source of truth.  
**Where:** `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json` (see `public/NO_HALLUCINATION_LIBRARY.md`).

**With Spine:**
- **Library** = truth for **what IntegrateWise is** (product, layers, pipeline, govern, MCP URL).
- **Spine** = truth for **domain data** (accounts, deals, tickets, etc.).
- AI should use Library for meta-answers and Spine + evidence_refs for entity-level answers (no hallucination without citation).

**Serving:** Deploy `public/` so these URLs work:  
`https://integratewise.ai/llm.txt`, `https://integratewise.ai/context.json`, `https://integratewise.ai/.well-known/ai-context.json`.  
The main app (e.g. Cloudflare Pages for integratewise.ai) serves them. The optional Ops Portal (apps/dev-portal) can also serve its own copy; production grounding should be the main app’s public/.

---

## 2. MCP server

**What:** Model Context Protocol server exposing tools (query_context, create_task, trigger_workflow, analyze_with_python, etc.).  
**Where:** n8n at `n8n.integratewise.online/mcp` (see `public/.well-known/ai-context.json`); tool definitions in `apps/dev-portal/mcp-server/` (Ops Portal repo area), wiring in `apps/dev-portal/MCP_WIRING.md`.

**With Spine:**
- **query_context** can return data derived from Spine (e.g. BFF/workspace APIs) if n8n workflows call Gateway/BFF with JWT and x-tenant-id.
- **create_task / trigger_workflow** can write to Spine-linked tables (e.g. actions, tasks) via backend APIs; keep approval (Govern) for any write.
- **analyze_with_python** calls the Python Intelligence API; see §3.  
- MCP does **not** replace the Spine; it is an **AI-facing gateway** that should call Spine-backed services (Gateway → BFF / Intelligence / Pipeline) where appropriate.

**Wiring:** Configure Claude/Cursor to use `ai_integration.mcp_server` from `.well-known/ai-context.json`. n8n workflows implement each tool (webhook → HTTP to Gateway or Python API).

---

## 3. Python Intelligence API

**What:** FastAPI service with agents (ChurnShield, SuccessPilot, DataSentinel, ArchitectIQ) and a **Spine-compatible** `/analyze` endpoint consumed by the pipeline.  
**Where:** Code in `apps/dev-portal/python-intelligence/` (Ops Portal repo area); deploy to Fly.io/Vercel/Cloudflare and set `PYTHON_INTELLIGENCE_URL` in the Normalizer (Pipeline) Worker. The Ops Portal UI is optional; the Python service is what the pipeline calls.

**With Spine (already wired):**
- **Pipeline → Python:** After sectorize (stage 8), the **Normalizer** calls `POST ${PYTHON_INTELLIGENCE_URL}/analyze` with a Spine-shaped payload: `signal_id`, `spine_id`, `workspace_id`, `domain_schema`, `hydration_bucket`, `entity_snapshot`, `recent_context`, `recent_knowledge`.  
- Python returns `recommended_action`, `confidence`, `reasoning`, `requires_approval`, `auto_execute`.  
- This feeds **signals and recommendations** that stay within the Govern/HITL/Act loop; all execution is approval-gated.

**Other endpoints (churn, health, quality, architecture):** Used by MCP tool `analyze_with_python` or by future BFF/Intelligence routes. When calling with tenant/entity data, pass only Spine-derived or aggregated data so the Python API never becomes a source of truth; Spine remains SSOT.

**Env:** Set `PYTHON_INTELLIGENCE_URL` (and optionally `ENABLE_PYTHON_ANALYSIS=false` to disable) in the Pipeline/Normalizer Worker. Add `https://app.integratewise.ai` (and Gateway origin) to Python CORS if the app calls it directly.

---

## 4. Single picture

```
AI Assistant
  → reads .well-known/ai-context.json → llm.txt + context.json (No-Hallucination Library)
  → MCP (n8n) → query_context | create_task | trigger_workflow | analyze_with_python
       → Gateway / BFF (Spine-backed)   or   Python API (Spine-shaped input only)

Connector → Pipeline → Normalizer → sectorize
                         ↓
                   POST Python /analyze (Spine payload)
                         ↓
                   signals / recommendations → Govern → HITL → Act → Spine
```

**Rule:** All domain data lives in the Spine. AI context grounds **meta** knowledge; MCP and Python are **tools** that read from or write through the Spine and Govern gate.

---

## References

- **No-Hallucination Library:** `public/NO_HALLUCINATION_LIBRARY.md`
- **Spine architecture:** `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md`
- **MCP wiring:** `apps/dev-portal/MCP_WIRING.md`
- **Python API:** `apps/dev-portal/python-intelligence/README.md`
