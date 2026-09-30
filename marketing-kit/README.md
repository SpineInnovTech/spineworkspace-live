# SpineWorkspace — Sales & Marketing Kit

Brand-accurate sales and marketing collateral for **SpineWorkspace** (product) by **SpineWorkspace** (company/infrastructure).

**Copy authority:** [`docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`](../docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md) and the approved public positioning in [`apps/marketing/lib/marketing-positioning.ts`](../apps/marketing/lib/marketing-positioning.ts). Every asset uses the canonical tagline _"One spine. Every operation. Governed."_, the core principle _"Humans govern. AI helps. Spine preserves continuity."_, and one-word **SpineWorkspace** spelling.

**Design authority:** `packages/design-system` foundation tokens v1 (dark surfaces `#0f1115`–`#1c212b`, primary `#00a1e0` / `#0176d3`, text `#e6e8ec`/`#9aa3b2`), Inter + IBM Plex Mono, and the official woven logomark from `apps/web/public/`.

## Contents

| Path                                           | What it is                                                                                                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `messaging/MESSAGING.md`                       | Positioning, boilerplates (25/50/100 words), claim pillars, terminology do/don't, LinkedIn + X posts, cold-email templates, poster copy appendix             |
| `posters/spineworkspace-poster-1-thesis.*`     | Flagship: "One spine. Every operation. Governed."                                                                                                            |
| `posters/spineworkspace-poster-2-principle.*`  | Operating principle + Humans/Agents ownership split                                                                                                          |
| `posters/spineworkspace-poster-3-tier0.*`      | Tier-0: "The Spine gives work its business context." + hierarchy diagram                                                                                     |
| `posters/spineworkspace-poster-4-governance.*` | Trust: memory rule, actor identity, reconciliation                                                                                                           |
| `posters/spineworkspace-poster-5-cta.*`        | CTA: "Your connected workbench." + activation link                                                                                                           |
| `one-pager/spineworkspace-one-pager.*`         | A4 sales one-pager (problem → how it works → ownership → trust → who it's for → CTA)                                                                         |
| `deck/spineworkspace-pitch.pptx`               | 10-slide pitch deck with speaker notes (editable PowerPoint)                                                                                                 |
| `decks/ai-agents/`                             | "The Evolution of AI Agents" — 13-slide thought-leadership deck (build sources + QA), distinct from the product pitch                                        |
| `decks/end-to-end-architecture/`               | "Full End-to-End" architecture deck — 25 slides (two dimensions, nine planes, twelve invariants), visualizing the founder framing on design-system v2 tokens |

Each poster ships in three formats: **PDF** (16×20 in, print), **PNG @2x** (3200×4000 master), **`-social.png`** (1080×1350, LinkedIn/Instagram portrait). The one-pager ships as A4 PDF + PNG.

## Re-rendering

```bash
# posters + one-pager (Playwright Chromium, local Inter/IBM Plex Mono in posters/src/fonts)
node marketing-kit/render.js
node marketing-kit/make-logomark.js   # only if the logomark SVG changes

# pitch deck (python-pptx) + programmatic QA
python3 marketing-kit/deck/build.py
python3 marketing-kit/deck/qa.py
```

Edit copy in `posters/src/*.html` and `one-pager/src/one-pager.html`; edit deck content in `deck/build.py`. Fonts are vendored locally in `posters/src/fonts/` (Google Fonts latin subsets) so rendering is deterministic and offline.

## Notes

- The deck uses **Inter** as its named font; if a viewer's machine lacks it, PowerPoint substitutes cleanly (metrics are close to Aptos/Segoe). All layout carries slack for this.
- Deck QA (`qa.py`) checks bounds, text-overflow estimates, overlaps, and placeholder leftovers. Terminology was also scanned for canon violations (`Twin Workbench`, `Spine Workspace`, `Coworker`, `Twin AI Memory` — all absent).
- The poster set intentionally uses the **v1 foundation palette** (Salesforce-blue primary). The older marketing-site hero uses a legacy emerald inline palette; if you prefer emerald posters, swap the accent tokens in `posters/src/poster.css` (`--pri`, `--pri-hover`, `--pri-deep` → `#1BA784` / `#34D399`) and re-run `render.js`.

## Asset policy (set 2026-09-03)

- **Build sources are the provenance** — HTML/CSS/fonts/scripts always stay versioned; they are small and they are the real source of truth.
- **Rendered binaries** (PNG/PDF/PPTX) stay versioned while each file is small (~5MB threshold). Anything larger moves to Git LFS or external storage with a pointer here, rather than growing every clone.
- Current heavyweights: `posters/*.png` masters (4–6MB each) — first candidates for LFS if more poster rounds land.
- `marketing-kit/` is deliverable storage: no app code references it, and Next file tracing follows imports only, so these assets never enter deployed bundles (verified 2026-09-03; `apps/web/next.config.mjs` uses standalone output that traces imports).
