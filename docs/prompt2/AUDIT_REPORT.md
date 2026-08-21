# Prompt 2: Repository Audit Report
Generated: Fri Aug 21 03:09:06 PM UTC 2026

## Executive Summary

| App | Package Name | TS Files | Classification | Action Required |
|-----|--------------|----------|----------------|-----------------|
| [activation](/workspace/github__integratewise__integratewise-live/apps/activation/) | `@integratewise/one-access-activation` | 7 | DUPLICATE | Consolidate into apps/one-access |
| [auth](/workspace/github__integratewise__integratewise-live/apps/auth/) | `@integratewise/one-access-auth` | 13 | DUPLICATE | Consolidate into apps/one-access |
| [connector](/workspace/github__integratewise__integratewise-live/apps/connector/) | `@integratewise/one-access-connector` | 15 | NEEDS_RENAME | Rename to @integratewise/connector |
| [desktop](/workspace/github__integratewise__integratewise-live/apps/desktop/) | `@integratewise/desktop` | 3 | CANONICAL | Verify client-only |
| [docs](/workspace/github__integratewise__integratewise-live/apps/docs/) | `@integratewise/docs` | 19 | CANONICAL | Verify documentation-only |
| [marketing](/workspace/github__integratewise__integratewise-live/apps/marketing/) | `@integratewise/marketing` | 56 | DUPLICATE | Remove workbench/runtime code |
| [mcp-servers](/workspace/github__integratewise__integratewise-live/apps/mcp-servers/) | `N/A` | 8 | CANONICAL | Verify machine-facing only |
| [mobile](/workspace/github__integratewise__integratewise-live/apps/mobile/) | `@integratewise/mobile` | 8 | CANONICAL | Verify client-only + FIX: Remove direct DB calls |
| [one-access](/workspace/github__integratewise__integratewise-live/apps/one-access/) | `@integratewise/one-access` | 18 | CANONICAL | Consolidate auth/activation here |
| [one-access-console](/workspace/github__integratewise__integratewise-live/apps/one-access-console/) | `@integratewise/one-access-console` | 15 | CANONICAL | Verify control plane |
| [platform](/workspace/github__integratewise__integratewise-live/apps/platform/) | `@integratewise/platform` | 108 | CANONICAL | Verify backend only + FIX: Remove direct DB calls |
| [platform-console](/workspace/github__integratewise__integratewise-live/apps/platform-console/) | `@integratewise/platform-console` | 9 | CANONICAL | Verify operator console |
| [portfolio](/workspace/github__integratewise__integratewise-live/apps/portfolio/) | `@integratewise/portfolio` | 23 | REVIEW | Decide: transform or merge into marketing |
| [web](/workspace/github__integratewise__integratewise-live/apps/web/) | `@integratewise/web` | 1155 | PROMPT_1 | Do not touch - owned by Prompt 1 + FIX: Remove direct DB calls |

## Detailed App Analysis

### `activation`

- **Package**: `@integratewise/one-access-activation`
- **TypeScript Files**: 7

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 3 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 1 occurrences
- **Connector**: 12 occurrences
- **MCP**: 1 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/activation/app/complete/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/activation/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/activation/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/activation/app/readiness/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/activation/components/activation-shell.tsx
  /workspace/github__integratewise__integratewise-live/apps/activation/components/journey.tsx
  /workspace/github__integratewise__integratewise-live/apps/activation/lib/fixtures.ts
  /workspace/github__integratewise__integratewise-live/apps/activation/package.json
  /workspace/github__integratewise__integratewise-live/apps/activation/tsconfig.json

### `auth`

- **Package**: `@integratewise/one-access-auth`
- **TypeScript Files**: 13

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 0 occurrences
- **Auth**: 5 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 6 occurrences
- **MCP**: 1 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/auth/app/activity/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/clients/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/consent/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/grants/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/providers/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/security/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/app/sessions/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/components/auth-shell.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/components/sign-in-flow.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/components/subpage.tsx
  /workspace/github__integratewise__integratewise-live/apps/auth/lib/fixtures.ts
  /workspace/github__integratewise__integratewise-live/apps/auth/package.json
  /workspace/github__integratewise__integratewise-live/apps/auth/tsconfig.json

### `connector`

- **Package**: `@integratewise/one-access-connector`
- **TypeScript Files**: 15

**Pattern Analysis:**

- **Workbench**: 1 occurrences
- **Spine**: 0 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 76 occurrences
- **MCP**: 34 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/connector/app/activity/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/capabilities/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/connections/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/discovery/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/grants/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/hosts/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/marketplace/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/matrices/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/app/publications/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/components/connector-shell.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/components/marketplace.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/components/subpage.tsx
  /workspace/github__integratewise__integratewise-live/apps/connector/lib/fixtures.ts
  /workspace/github__integratewise__integratewise-live/apps/connector/package.json
  /workspace/github__integratewise__integratewise-live/apps/connector/tsconfig.json

### `desktop`

- **Package**: `@integratewise/desktop`
- **TypeScript Files**: 3

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 0 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 0 occurrences
- **MCP**: 0 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/desktop/electron.vite.config.ts
  /workspace/github__integratewise__integratewise-live/apps/desktop/package.json
  /workspace/github__integratewise__integratewise-live/apps/desktop/src/main/index.ts
  /workspace/github__integratewise__integratewise-live/apps/desktop/src/preload/index.ts

### `docs`

- **Package**: `@integratewise/docs`
- **TypeScript Files**: 19

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 7 occurrences
- **Auth**: 1 occurrences
- **Gateway**: 2 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 2 occurrences
- **Connector**: 1 occurrences
- **MCP**: 6 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/docs/app/(docs)/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/components/ecosystem/ecosystem-shell.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/components/footer.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/components/media/CloudinaryImage.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/components/navbar.tsx
  /workspace/github__integratewise__integratewise-live/apps/docs/lib/cms.ts
  /workspace/github__integratewise__integratewise-live/apps/docs/lib/utils.ts
  /workspace/github__integratewise__integratewise-live/apps/docs/package.json
  /workspace/github__integratewise__integratewise-live/apps/docs/tsconfig.json

### `marketing`

- **Package**: `@integratewise/marketing`
- **TypeScript Files**: 56

**Pattern Analysis:**

- **Workbench**: 52 occurrences
- **Spine**: 303 occurrences
- **Auth**: 6 occurrences
- **Gateway**: 1 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 16 occurrences
- **Connector**: 12 occurrences
- **MCP**: 5 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/marketing/app/(integratewise)/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/(integratewise)/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/marketplace/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/platform/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/[...slug]/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/(solutions)/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/solutions/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/app/(spineworkspace)/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/hero/hero-section.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/product/platform-cta.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/product/platform-features.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/product/platform-hero.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/final-cta.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/how-it-works-section.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/pricing-section.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/problem-section.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/product-examples-section.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/solution-section.tsx
  /workspace/github__integratewise__integratewise-live/apps/marketing/components/sections/trust-section.tsx
  ... (truncated)

### `mcp-servers`

- **Package**: `N/A`
- **TypeScript Files**: 8

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 0 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 0 occurrences
- **MCP**: 43 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/index.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/auth.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/cors.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/error-handler.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/index.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/logging.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/rate-limit.ts
  /workspace/github__integratewise__integratewise-live/apps/mcp-servers/src/middleware/validation.ts

### `mobile`

- **Package**: `@integratewise/mobile`
- **TypeScript Files**: 8

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 0 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 3 occurrences
- **DirectDB**: 10 occurrences
- **Twin**: 0 occurrences
- **Connector**: 36 occurrences
- **MCP**: 0 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/mobile/app/index.tsx
  /workspace/github__integratewise__integratewise-live/apps/mobile/app.json
  /workspace/github__integratewise__integratewise-live/apps/mobile/app/_layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/mobile/app/playbook.tsx
  /workspace/github__integratewise__integratewise-live/apps/mobile/app/settings.tsx
  /workspace/github__integratewise__integratewise-live/apps/mobile/app/signals.tsx
  /workspace/github__integratewise__integratewise-live/apps/mobile/lib/api-client.ts
  /workspace/github__integratewise__integratewise-live/apps/mobile/lib/supabase-provider.tsx
  /workspace/github__integratewise__integratewise-live/apps/mobile/lib/theme.ts
  /workspace/github__integratewise__integratewise-live/apps/mobile/package.json

### `one-access`

- **Package**: `@integratewise/one-access`
- **TypeScript Files**: 18

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 3 occurrences
- **Auth**: 5 occurrences
- **Gateway**: 5 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 11 occurrences
- **MCP**: 0 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/one-access/package.json
  /workspace/github__integratewise__integratewise-live/apps/one-access/src/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access/src/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access/src/lib/universal-types.ts
  /workspace/github__integratewise__integratewise-live/apps/one-access/tsconfig.json

### `one-access-console`

- **Package**: `@integratewise/one-access-console`
- **TypeScript Files**: 15

**Pattern Analysis:**

- **Workbench**: 1 occurrences
- **Spine**: 0 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 76 occurrences
- **MCP**: 34 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/activity/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/capabilities/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/connections/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/discovery/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/grants/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/hosts/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/marketplace/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/matrices/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/app/publications/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/components/connector-shell.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/components/marketplace.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/components/subpage.tsx
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/lib/fixtures.ts
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/package.json
  /workspace/github__integratewise__integratewise-live/apps/one-access-console/tsconfig.json

### `platform`

- **Package**: `@integratewise/platform`
- **TypeScript Files**: 108

**Pattern Analysis:**

- **Workbench**: 18 occurrences
- **Spine**: 244 occurrences
- **Auth**: 126 occurrences
- **Gateway**: 77 occurrences
- **DirectDB**: 9 occurrences
- **Twin**: 142 occurrences
- **Connector**: 585 occurrences
- **MCP**: 394 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/platform/app/architecture/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/app/(shell)/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/app/(shell)/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/app/tailadmin-architecture/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/admin-subnav.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/agent-fleet.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/card.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/data-table.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/platform-console.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/primitives.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/status-pill.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/admin/tenant-table.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/approvals/approval-queue.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/brand-logo.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/configuration/config-manager-panel.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/connectors/connector-catalog.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/governance/governance-panel.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/governance/governance-queue.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform/components/home/command-rail.tsx
  ... (truncated)

### `platform-console`

- **Package**: `@integratewise/platform-console`
- **TypeScript Files**: 9

**Pattern Analysis:**

- **Workbench**: 1 occurrences
- **Spine**: 2 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 1 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 1 occurrences
- **Connector**: 26 occurrences
- **MCP**: 9 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/platform-console/package.json
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/components/header.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/components/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/components/sidebar.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/components/ui.tsx
  /workspace/github__integratewise__integratewise-live/apps/platform-console/src/lib/types.ts
  /workspace/github__integratewise__integratewise-live/apps/platform-console/tsconfig.json

### `portfolio`

- **Package**: `@integratewise/portfolio`
- **TypeScript Files**: 23

**Pattern Analysis:**

- **Workbench**: 0 occurrences
- **Spine**: 0 occurrences
- **Auth**: 0 occurrences
- **Gateway**: 0 occurrences
- **DirectDB**: 0 occurrences
- **Twin**: 0 occurrences
- **Connector**: 0 occurrences
- **MCP**: 0 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/portfolio/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/contact-form.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/creative-hero.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/floating-nav.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/glassmorphic-card.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/hero-animation.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components.json
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/mouse-follower.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/project-card.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/scroll-progress.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/section-heading.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/skill-badge.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/theme-provider.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/timeline.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/ui/badge.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/ui/button.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/ui/input.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/ui/textarea.tsx
  /workspace/github__integratewise__integratewise-live/apps/portfolio/components/ui/toast.tsx
  ... (truncated)

### `web`

- **Package**: `@integratewise/web`
- **TypeScript Files**: 1155

**Pattern Analysis:**

- **Workbench**: 402 occurrences
- **Spine**: 1850 occurrences
- **Auth**: 719 occurrences
- **Gateway**: 342 occurrences
- **DirectDB**: 453 occurrences
- **Twin**: 1596 occurrences
- **Connector**: 1554 occurrences
- **MCP**: 343 occurrences

**File Structure:**

  /workspace/github__integratewise__integratewise-live/apps/web/app/404-workspace/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/administration/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/admin/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/agents/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/app/layout.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/app/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/architecture/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/brainstorming/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/campaigns/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/capabilities/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/clients/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/content/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/customer-success/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/customer-zero/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/data-flow/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/data-sources/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/deals/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/evidence/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/finance/page.tsx
  /workspace/github__integratewise__integratewise-live/apps/web/app/founder/page.tsx
  ... (truncated)

## Summary Statistics

```
Total Apps: 15
Total TypeScript Files: 1459
Canonical Apps: 8
Apps Needing Work: 5
```

