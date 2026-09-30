# End-to-End Architecture deck — "Full End-to-End"

25-slide dark architecture deck (16:9) visualizing the founder's **Full
End-to-End** framing (2026-09-03) on top of the **SpineWorkspace Founder Canon
2026-08-31 (v6.0.0)**. Built 2026-09-03.

**Source of truth:** the founder's Full End-to-End framing (chat, 2026-09-03)
as interpreted against the Founder Canon v6.0.0
(`~/Downloads/SpineWorkspace_Founder_Canon_2026-08-31.md`; in-tree statement:
`docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`). This deck is a
**visualization, not canon** — changing canon requires an ADR.

**Terminology guards applied:** "AI Workbench (Twin)" everywhere (never the
retired "Twin Workbench"); Governance has four outcomes (allow · deny ·
require approval · delegate/bounded); Continuity Bridge is distinct from IW
Spine Network MCP and MCP Pool; Spine Cache never becomes truth.

## Structure (25 slides)

1 cover · 2 two dimensions (what × how) · 3 business-level loop · 4 identity→authority ·
5 ecosystem→discovery + question chain · 6 activation compiler · 7 ingestion flows ·
8 base spine · 9 spine fabric & storage planes · 10 three memory domains ·
11 AI active context · 12 projection · 13 OODA · 14 intent→work · 15 capability fabric ·
16 local/MCP Pool/IW Spine Network/Continuity Bridge · 17 governance→execution ·
18 closure · 19 action ledger · 20 closed loop · 21 nine planes · 22 three fabrics ·
23 twelve invariants · 24 Customer Zero + P2.4 · 25 closing (frozen formulation).

## Rebuild

```bash
cd marketing-kit/decks/end-to-end-architecture
npm install pptxgenjs@3.12.0        # or NODE_PATH to a shared install
NODE_PATH=<path-to-pptxgenjs> node build.js
python3 postfix_qa.py spineworkspace-end-to-end-architecture.pptx
# render for review (LibreOffice):
/Applications/LibreOffice.app/Contents/MacOS/soffice --headless \
  -env:UserInstallation=file:///tmp/lo-qa-profile --convert-to pdf --outdir render \
  spineworkspace-end-to-end-architecture.pptx
pdftoppm -png -r 100 render/spineworkspace-end-to-end-architecture.pdf render/slide
```

Design: design-system v2 dark tokens (`--iw-*`: bg #0F1115, primary #00A1E0,
warning #F59E0B, info #38BDF8); fonts Segoe UI + Consolas (canonical fallback
chain). QA: `postfix_qa.py` strips duplicate `<a:pPr>` per paragraph
(pptxgenjs rich-text schema issue) and estimates overflow/overlap.
