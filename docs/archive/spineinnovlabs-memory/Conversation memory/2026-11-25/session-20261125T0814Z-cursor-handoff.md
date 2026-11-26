# Session handoff — 2026-11-25T08:14Z

## Goal

Read the Platform Board and apply the installed design skills to the shell every signed-in page uses.

## Done

Mapped `apps/platform`: Next.js 16 App Router, customer shell at `app/(shell)`, operator shell at `app/(control)`, navigation from `lib/navigation-catalog.ts`, viewer from a verified Gateway session, design system `@spineworkspace/design-system` with the enterprise appearance.

Keyboard focus now covers the sidebar controls that previously had none. Unbound destinations announce their binding in the link. Page search dismisses from a button and is a modal dialog. Reduced motion stops the sidebar width and chevron transitions.

## Proof

`pnpm exec vitest run --config vitest.config.mts components/shell/console-sidebar.test.tsx components/shell/console-header.test.tsx` — 11 passed.

## Boundary

Presentation only. Authorization, Gateway calls, schemas, and publication are unchanged. The signed-in console was not opened in a browser because `getViewer()` fails closed without a verified session.

## Next

Use the same guideline pass on a signed-in module once a Gateway session is available. Do not restyle the Figma Make shell or change the fixed navigation grammar.
