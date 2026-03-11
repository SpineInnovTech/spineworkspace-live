# Happy Path Verification Summary

> Run after major changes. Last run: 2026-03-11.

## 1. Scripts (live gateway)

| Script | Purpose | How to run |
|--------|---------|------------|
| `scripts/verify-deployment.sh` | Health + L2 insights/recommendations | `./scripts/verify-deployment.sh` or `BASE_URL=https://gateway.integratewise.ai ./scripts/verify-deployment.sh` |
| `scripts/verify-l2-happy-path.sh` | L2 flow: insights → dismiss, recommendations → approve → decision log | `./scripts/verify-l2-happy-path.sh` or `BASE_URL=https://gateway.integratewise.ai ./scripts/verify-l2-happy-path.sh` |

**Note:** Both scripts target `https://gateway.integratewise.ai` by default. When the gateway is unreachable, `verify-deployment.sh` still runs L2 checks and exits 0 (resilient). Set `STRICT=1` to exit 1 on health failure (e.g. CI after deploy).

## 2. Unit tests

| Package | Command | Status (last run) |
|---------|---------|-------------------|
| MCP Connector (Flow C session memory) | `pnpm --filter @integratewise/mcp-connector test` | ✅ 5 passed |
| Intelligence | `pnpm --filter @integratewise/intelligence test` | ✅ 5 passed |
| Workflow analytics slice | `cd services/workflow && pnpm exec vitest run src/analytics.test.ts` | ✅ 9 passed |
| Connectors | `pnpm --filter @integratewise/connectors test` | ✅ passWithNoTests |
| Tenants | `pnpm --filter @integratewise/tenants test` | ✅ passWithNoTests |
| Full turbo test | `pnpm test` | agents, workflow, knowledge, rbac pass. Cloudflare Workers packages use `vitest-stubs/cloudflare-workers.ts` + per-package vitest.config alias. Other failures (e.g. @integratewise/billing webhook tests) are pre-existing. |

## 3. E2E (Playwright)

- **Command:** `cd apps/web && pnpm run test:e2e` (or `pnpm run test:e2e:chromium` for Chromium only).
- **First-time:** Install browser: `pnpm run test:e2e:install` (Chromium only) or `pnpm exec playwright install` (all).
- **Requires:** Dev server starts (Playwright can start it automatically; ensure no build errors in `performance-monitor.ts`, `dashboard-view` import).
- **Chromium-only:** Use `test:e2e:chromium` when Firefox/WebKit are not installed to avoid "Executable doesn't exist" failures.

### User journey E2E (`e2e/user-journey.spec.ts`)

Covers landing → auth → onboarding flow:
- Landing page loads with hero and nav
- Platform, Pricing navigation
- Get started → /signup → /app?signup=1 → SignUp page
- Log in → /app → Login page
- Hero CTA → /app
- Login/SignUp toggle, form fields
- Without auth: Login/SignUp shown (not onboarding)

**Note:** These tests require the React app to render. If the page is blank, check for JS errors (e.g. missing `VITE_SUPABASE_*` env, PostCSS). Routing tests (`no-redirects.spec.ts`) pass without full render.

## 4. Documented happy paths

| Doc | Flow |
|-----|------|
| [PRODUCT_HAPPY_PATH.md](./PRODUCT_HAPPY_PATH.md) | Signup → onboarding → connectors → hydration → workspace → L2 suggestions → approvals → audit |
| [L2_HAPPY_PATH_TRANSCRIPT.md](./L2_HAPPY_PATH_TRANSCRIPT.md) | L2 slice: insights, dismiss, recommendations, approve, decision log (curl + KV) |
| [HAPPY_PATH_CUSTOMER_SUCCESS.md](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | CS: cs-today, at-risk, playbooks, renewals |
| [HAPPY_PATH_FOUNDER_OPERATOR.md](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Founder: personal desk, founder-today, projects |
| Plus: IT Security, Knowledge, Frontline IC, Developer/DevOps, Finance (see [NAVIGATION.md](./NAVIGATION.md)) |

## 5. Quick local verification (no live gateway)

```bash
# Unit tests that don't depend on Cloudflare Workers runtime
pnpm --filter @integratewise/mcp-connector test
pnpm --filter @integratewise/intelligence test
cd services/workflow && pnpm exec vitest run src/analytics.test.ts
```

## 6. BFF path fix (analytics)

The BFF now strips the `/analytics` prefix when forwarding to the analytics sub-app, so the sub-app receives `/conversion`, `/performance`, `/dashboard`, etc. Unit tests call the sub-app with those paths directly.
