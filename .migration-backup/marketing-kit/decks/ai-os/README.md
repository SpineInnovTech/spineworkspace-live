# SpineWorkspace AI OS — slide deck (skill: spineworkspace-ai-os)

30-slide light-theme presentation (1280×720 → 16:9 PPTX) built from the
**spineworkspace-ai-os** skill template pack (user-provided zip, migrated from
a legacy template). Built and canon-adapted 2026-09-03.

## Adaptations applied to the migrated templates

- **Terminology:** "Atlas Spine" → "Spine Network" (incl. the uppercase badge);
  cover/quote "SpineWorkspace AI Workspace" → "SpineWorkspace AI OS";
  "AI Workspace Flow" → "AI OS Flow".
- **Palette:** legacy Tailwind blues re-tokened to design-system v1 light
  primary (#2563eb→#0176d3, #1e40af→#014486, #3b82f6→#0284c7, light tints to
  #eaf4fc/#c9e5f5/#f0f8fd) + an injected override block for the five Tailwind
  `*-blue-*` utility classes in use.
- **Layout repairs** (migrated-template defects): vertical overflow fixed on
  diagram-control-data-plane (scale 0.76), tiles-deployment-options (0.84),
  pipeline-ai-loader (chips moved into flow, step icons compressed);
  table-canonical-data-model rows compressed so all 9 rows fit;
  layers-views-as-lenses Domain Hubs z-order; diagram-infinity-loop NORMALIZE
  label position; grid-integration-ecosystem-logos descriptions shortened.

## Rebuild

```bash
cd marketing-kit/decks/ai-os
node render.js     # Playwright Chromium via installed Edge channel (no browser download)
node assemble.js   # full-bleed 16:9 PPTX from render/ (needs pptxgenjs: NODE_PATH or npm i)
```

QA: judge-verified all 30 rendered pages (2026-09-03). QA previews live in
`judge/` (gitignored, regenerable via `sips -Z 1280 render/x.png`).

## Notes

- The pristine (pre-adaptation) template pack is also installed at
  `~/.openclaw-autoclaw/skills/spineworkspace-ai-os/` with the adapted slides
  synced back — this repo copy is the working home.
- Slide content is the template's AI-OS narrative (May 2026 vintage); deeper
  copy rewrites toward the current Founder Canon are a content follow-up —
  terminology and branding are canon-clean as rendered.
