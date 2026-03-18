# No-Hallucination Library

> Canonical grounding assets so AI assistants answer about IntegrateWise from **source of truth only** — no hallucination without citation.

## What it is

The **No-Hallucination Library** is the set of static, versioned files that AI agents (Claude, ChatGPT, Cursor, MCP clients) **must** read before answering questions about IntegrateWise. Every claim about product, architecture, or process should be traceable to these files or to cited Spine/evidence.

## Canonical files (this repo)

| File                              | Purpose                                                                                                                    | URL (production)                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **`llm.txt`**                     | Human- and AI-readable context: company, product, philosophy, architecture summary, CTA, MCP server, data commitments.     | `https://integratewise.ai/llm.txt`                     |
| **`context.json`**                | Machine-readable structured data: layers, pipeline, data flows, engine loop, govern, spaces, hydration, agents.            | `https://integratewise.ai/context.json`                |
| **`.well-known/ai-context.json`** | AI agent discovery: schema version, org, product, MCP server URL, **grounding_files** (links to llm.txt and context.json). | `https://integratewise.ai/.well-known/ai-context.json` |

All three live under **`public/`** at repo root. **Copies** are in **`apps/web/public/`** (and `apps/web/public/.well-known/ai-context.json`) so the main SPA build (Cloudflare Pages) serves them at `/llm.txt`, `/context.json`, `/.well-known/ai-context.json`. When you update the Library, edit **repo root `public/`** first, then copy the same content into **`apps/web/public/`** so both deployments stay in sync.

## How to use

1. **AI assistant / MCP client:** On startup or before answering about IntegrateWise, fetch `.well-known/ai-context.json` to discover `grounding_files`, then fetch `human_readable` (llm.txt) and `structured_context` (context.json). Use them as the only source for product/architecture claims.
2. **Humans:** Share `https://integratewise.ai/llm.txt` or the discovery URL so any AI can self-ground.
3. **Evidence rule:** In-app insights and L2 outputs already link to Spine and evidence_refs; the Library grounds **meta** knowledge (what IntegrateWise is, how it works). For entity-level answers, cite Spine + evidence, not only the Library.

## Updating the Library

- **llm.txt:** Edit `public/llm.txt`. Keep it concise; add new sections for new capabilities. Update the "Updated" line and version (e.g. 3.6).
- **context.json:** Edit `public/context.json`. Additive changes only for compatibility; bump `version` and `updated` when you change structure or meaning.
- **.well-known/ai-context.json:** Edit `public/.well-known/ai-context.json`. Update `last_updated` and `grounding_files` URLs if the base URL changes.

After edits: (1) Update repo root `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json`. (2) Copy the same files to `apps/web/public/` and `apps/web/public/.well-known/ai-context.json` so the web app build serves them.

## Relation to Spine and evidence

- **Spine** = source of truth for **domain data** (accounts, deals, tickets, etc.). Entity 360 and L2 reason over Spine only.
- **Evidence drawer / evidence_refs** = source of truth for **why** a recommendation was made (citations).
- **No-Hallucination Library** = source of truth for **what IntegrateWise is** (product, architecture, flows, govern, MCP, **Python Intelligence**). No AI should describe IntegrateWise from memory alone; it should use these files.
- **Python Intelligence** = FastAPI service called by the Normalizer (and MCP tool `analyze_with_python`) with **Spine-shaped input only**. It is not a source of truth; Spine remains SSOT. Recommendations from Python flow into Govern/HITL/Act.

Together: **Library (meta) + Spine (data) + evidence (citations) + Python (Spine-shaped analysis only)** = no hallucination with attribution.

## When is the No-Hallucination Library “real”?

**The No-Hallucination Library is real only when the Knowledge UI / IQ Hub (or equivalent) is at least accessible to the AI (AIA) via MCP** (or the same kind of path).

- **AIA never has access to Spine.** The AI does not read from Spine or from “memory” (direct DB). It only gets what we expose.
- **AIA can have related data only via Cloudflare** — i.e. via APIs or MCP tools that our Workers (or n8n, etc.) expose and that return data we choose to serve. **Not via memory** (no direct access to Supabase/Spine/DB).
- So: the static Library (llm.txt, context.json) grounds **meta** (what IntegrateWise is). For the Library to be **real** no-hallucination, the AI must also be able to access **Knowledge UI / IQ Hub** through MCP (or equivalent): that is the curated space we expose to the AI via Cloudflare. Without that access, the AI has no way to ground answers in the knowledge we hold; with it, the AI gets related data only through what we return from our services.

**Summary:** No-Hallucination Library is real only when **Knowledge UI / IQ Hub is accessible to the AI via MCP** (or similar). The AI never accesses Spine; related data comes **via Cloudflare only, not via memory**.

## Intent: Atlassian-style connector (access only)

The real intent is an **Atlassian-kind-of connector**: ChatGPT and other GPTs can **directly access** the Knowledge UI / IQ Hub space (the same way external AIs can access Confluence/Jira via Atlassian’s connector). Here we are **not** allowing direct write into this space — we allow **direct access only** (read). So external AIs can read from the Library and Knowledge/IQ Hub via MCP or equivalent; they do not write directly into it.

## References

- **Architecture:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`
- **AI context + MCP + Python with Spine:** `docs/INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md` — canonical doc for No-Hallucination Library, MCP, and Python Intelligence wiring.
- **Python Intelligence:** `apps/dev-portal/python-intelligence/` (service code); Normalizer calls `PYTHON_INTELLIGENCE_URL/analyze`; BFF proxies `POST /api/v1/workspace/python/analyze`.
- **CLAUDE.md:** `public/` listed as "Static assets + No-Hallucination Library"
