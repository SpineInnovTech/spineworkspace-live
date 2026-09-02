# AI Agents deck — "The Evolution of AI Agents"

13-slide thought-leadership deck (16:9, dark) on how the discipline of building
with LLMs evolved: **Prompt Engineering → Context Engineering → Harness
Engineering**, anchored by a 2020–2026 master timeline. Built 2026-09-03.

Distinct from [`deck/`](../deck/) (the SpineWorkspace product pitch): different
narrative and audience — industry/talk content, not product sales.

## Rebuild

```bash
cd marketing-kit/decks/ai-agents
npm install pptxgenjs@3.12.0          # local, one-time
node build.js                          # writes the-evolution-of-ai-agents.pptx
python3 postfix_qa.py                  # pPr schema fix + overflow/overlap QA
```

## Design

Dark `#0A0F16` family, cyan `#22D3EE` primary, amber `#FBBF24` accent;
stage colors (steel → cyan → amber) encode the three eras; a mini-timeline
position strip appears on each section divider. Fonts: Segoe UI + Consolas
(Office-shipped; both appear in the design-system font fallback chains).

Note: this deck predates the design-system token swap and does **not** use the
v2 `--iw-*` tokens — it is a generic tech-topic deck, not product-branded. If
it ever becomes product-facing, rebuild it on the foundation tokens (swap the
`C` block in `build.js`).
