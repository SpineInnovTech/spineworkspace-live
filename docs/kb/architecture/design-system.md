# Design system and screen-reference rules

[Back to index](../README.md)

## Canonical design system

The design system is the `@spineworkspace/design-system` package in `.migration-backup/packages/design-system` (version 1). Tokens are in `.migration-backup/packages/design-system/src/foundation/tokens.ts` and `.migration-backup/packages/design-system/src/foundation/tokens.css`.

- Fonts: Atkinson Hyperlegible (body), Fraunces (display), IBM Plex Mono (code and data).
- Primary color: `#0176D3`, in an ice-blue, blue, and white palette.
- Do not substitute the superseded "v2" palette that appears in some secondary references.
- Do not replace the design system with an unrelated generated component library.

## Screen references

The canonical index of design references is `.migration-backup/docs/operations/screen-reference-sources.md` (ADR-2026-11-26-01):

1. `SpinePlatform-main` (the Figma Make project) is the primary screen reference.
2. User-supplied screenshots guide structure, content, and flows. They are not code to copy wholesale.
3. Figma Make is where UI is designed and approved. GitHub owns the versioned source.

Related inventories: `.migration-backup/docs/operations/platform-screen-to-capability-matrix-2026-11-28.md` and `.migration-backup/docs/operations/screen-verification-plan.md`.

## Ownership

- Platform surfaces: `apps/platform`
- Human, Twin, and domain work: `apps/web`
- Marketing pages: `apps/marketing`

Role-specific landing pages share one structure and visual shell; only the problem statement, connected-work preview, and domain features change.

## Brand rules

- The product name is **SpineWorkspace** (compact form). "Spine Workspace" is informal prose only.
- "Spine" means a data fabric. Never draw it as a backbone, vertebrae, or skeleton; use fabric, graph, store, or network imagery.
- The legacy IntegrateWise name and logo should not appear in new work.

## Mockups

New UI ideas can be prototyped on the canvas with the [mockup sandbox](../artifacts/mockup-sandbox.md), then moved into the real app using these tokens.
