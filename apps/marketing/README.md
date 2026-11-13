# Spine Workspace Marketing (`apps/marketing`)

**Package:** `@spineworkspace/marketing`
**Host Binding:** `spineworkspace.com` / `www`

## Definite Use

The public front door that leads a person to install or sign in.

### Core Responsibilities
- Public brand presentation for Spine Workspace.
- Explains the value proposition of shared human-AI business context.
- Acquisition funnel guiding prospective customers to sign in or install host extensions.

## Verification

From the repository root:

```bash
pnpm --filter @spineworkspace/marketing test
pnpm --filter @spineworkspace/marketing typecheck
pnpm --filter @spineworkspace/marketing build
pnpm --filter @spineworkspace/marketing test:e2e
```

The browser suite starts the marketing app on port 5127, independently of the Workbench tests.
Set `MARKETING_PORT` to use another local port, or `MARKETING_BASE_URL` to test an existing
server without starting one. Use `PLAYWRIGHT_CHANNEL=chrome` when running with installed
Google Chrome. Otherwise the suite uses Playwright's Chromium. Test artifacts stay in `.next/`.

Browser checks cover hero spacing, all eight preview modes, keyboard navigation, mobile
navigation, responsive controls, visible phone content, graph-node separation, and shared
page layouts. Viewports range from 320 to 1440 pixels wide.
