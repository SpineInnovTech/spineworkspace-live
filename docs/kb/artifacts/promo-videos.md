# Promo videos (16:9, 9:16, 1:1)

[Back to index](../README.md)

## Purpose

Three animated promo films (React + Framer Motion) that explain SpineWorkspace. They auto-play and loop; they have no interactive elements apart from the preview player controls.

| Format | Artifact folder | Preview path | Port |
| --- | --- | --- | --- |
| 16:9 landscape | `artifacts/spineworkspace-promo` | `/spineworkspace-promo/` | 26126 |
| 9:16 vertical (social) | `artifacts/spineworkspace-promo-vertical` | `/spineworkspace-promo-vertical/` | 21159 |
| 1:1 square | `artifacts/spineworkspace-promo-square` | `/spineworkspace-promo-square/` | 26079 |

## Scenes

Each film has the same six scenes: Open, Sources, Context, Workbench, Runtime, Close. In the 16:9 and 9:16 films they are in `src/components/video/scenes/`, for example `artifacts/spineworkspace-promo/src/components/video/scenes/OpenScene.tsx`. Scene timing lives in `src/components/video/sceneMeta.ts`.

Other files:

- `artifacts/spineworkspace-promo/SCRIPT.md` and `artifacts/spineworkspace-promo-square/SCRIPT.md` — narration scripts
- `artifacts/spineworkspace-promo/src/components/video/Captions.tsx` — captions (16:9 only)
- A `validate-recording.sh` script in each video folder runs pre-export checks, for example `artifacts/spineworkspace-promo/scripts/validate-recording.sh`

## How to run

```bash
pnpm --filter @workspace/spineworkspace-promo run dev
pnpm --filter @workspace/spineworkspace-promo-vertical run dev
pnpm --filter @workspace/spineworkspace-promo-square run dev
```

Each needs `PORT` and `BASE_PATH`; the workflows set them. Run the validation script before exporting a recording.

## Known issue

The end card still uses the legacy IntegrateWise logo. A separate task tracks replacing it.
