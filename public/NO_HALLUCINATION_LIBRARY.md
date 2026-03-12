# No-Hallucination Library

> Canonical grounding assets so AI assistants answer about IntegrateWise from **source of truth only** — no hallucination without citation.

## What it is

The **No-Hallucination Library** is the set of static, versioned files that AI agents (Claude, ChatGPT, Cursor, MCP clients) **must** read before answering questions about IntegrateWise. Every claim about product, architecture, or process should be traceable to these files or to cited Spine/evidence.

## Canonical files (this repo)

| File | Purpose | URL (production) |
|------|---------|------------------|
| **`llm.txt`** | Human- and AI-readable context: company, product, philosophy, architecture summary, CTA, MCP server, data commitments. | `https://integratewise.ai/llm.txt` |
| **`context.json`** | Machine-readable structured data: layers, pipeline, data flows, engine loop, govern, spaces, hydration, agents. | `https://integratewise.ai/context.json` |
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
- **No-Hallucination Library** = source of truth for **what IntegrateWise is** (product, architecture, flows, govern). No AI should describe IntegrateWise from memory alone; it should use these files.

Together: **Library (meta) + Spine (data) + evidence (citations)** = no hallucination with attribution.

## References

- **Architecture:** `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md`
- **AI context + MCP + Python with Spine:** `docs/INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md`
- **CLAUDE.md:** `public/` listed as "Static assets + No-Hallucination Library"
