# IntegrateWise Workspace App

This is the consolidated frontend application for IntegrateWise, merging the legacy `apps/web` and the original `_reference/app` into a single Next.js App Router application.

## Architecture

- **Frontend:** Next.js 16 App Router (`src/app/`)
- **Backend API:** Hono on Cloudflare Workers (`packages/api/src/`)
- **Database:** Cloudflare D1
- **Deployment:** Cloudflare Pages

## API Routes Status

### Merged into Hono Backend (`packages/api/src/`)
These routes have been ported to the unified Hono backend and use D1:

- `GET /api/billing/plans`
- `GET /api/billing/subscription`
- `GET /api/billing/entitlements`
- `GET /api/billing/invoices`
- `GET /api/billing/checkout`
- `POST /api/billing/subscribe`
- `POST /api/billing/cancel`
- `POST /api/billing/change-plan`
- `POST /webhooks/hubspot` (enhanced)
- `POST /webhooks/asana` (new)
- `GET /api/webhooks/health`
- `GET /api/webhooks/providers`
- `GET /api/search`
- `POST /api/support/contact`
- `GET /api/templates/download`
- `POST /api/workspace/bootstrap`
- `GET /api/insights/patterns`
- `GET /api/spend/summary`
- `GET /api/spend/trend`
- `GET /api/cs/health-score`
- `POST /api/cs/health-score`
- `GET /api/goals/progress`
- `POST /api/goals/progress`
- `GET /api/sync/schedule`
- `POST /api/sync/schedule`
- `GET /api/data-sync`
- `POST /api/data-sync`
- `POST /api/website/track`
- `GET /api/health` (enhanced)

### Retained as Next.js API Routes (`apps/workspace/src/app/api/`)
These routes are kept in the Next.js app due to Vercel AI SDK dependencies, Supabase SSR auth, or complex external SDK requirements:

#### AI & Chat
- `POST /api/ai/chat` — Vercel AI SDK streaming (`ai` package)
- `POST /api/chat/stream` — `@ai-sdk/openai` streaming

#### Brainstorm
- `POST /api/brainstorm/analyze`
- `GET/POST /api/brainstorm/daily-insights`
- `POST /api/brainstorm/execute`

#### Cron Jobs
- `GET /api/cron/daily-insights`
- `GET /api/cron/hourly-insights`
- `GET /api/cron/integrity-check`
- `GET /api/cron/outbox`
- `GET /api/cron/spend-insights`
- `GET /api/cron/sync-scheduler`

#### Loader System
- `GET/POST /api/loader/[source]`
- `POST /api/loader/analyze-template`
- `GET/POST /api/loader/creamy-preview`
- `POST /api/loader/generate-schema`
- `GET/POST /api/loader/input-source`
- `POST /api/loader/render`
- `POST /api/loader/stage1`
- `GET/POST /api/loader/stage2`
- `GET/POST /api/loader/sync`

#### BYOM / BYOT
- `GET/POST/DELETE /api/byom`
- `GET/POST/DELETE /api/byot`

#### Neutron (Browser Tab Intelligence)
- `POST /api/neutron/ingest`
- `POST /api/neutron/clear`
- `POST /api/neutron/promote`

#### Webhooks (Complex Signature Verification)
- `POST /api/webhooks/slack` — Slack signature + triage AI
- `POST /api/webhooks/discord` — Discord Ed25519 verification
- `GET/POST /api/webhooks/ai-relay` — HMAC-SHA256 custom relay
- `GET/POST /api/webhooks/[provider]` — Generic dispatcher (10+ providers)
- `GET/POST /api/webhooks/asana` — Asana webhook
- `POST /api/webhooks/brainstorm` — Brainstorm inbound webhook

#### Analytics & Capture
- `POST /api/website/track`
- `GET/POST /api/capture`
- `POST /api/webhook`
- `GET/POST /api/webhook-scheduler/trigger`

## Migration Path (Phase 2)

The retained routes should eventually be migrated to the Hono backend:

1. **AI Routes:** Migrate to Cloudflare Workers AI binding (`c.env.AI`) when Vercel AI SDK adds full Worker-compatible streaming support.
2. **Loader System:** Rewrite external SDK calls (Notion, HubSpot, Gmail, Sheets) to use raw HTTP / fetch-compatible libraries.
3. **Neutron:** Migrate from Neon Postgres to D1, or keep as external service.
4. **Cron Jobs:** Convert to Cloudflare Cron Triggers in `wrangler.toml`.
5. **Webhooks:** Port Slack/Discord signature verification to Web Crypto API (already possible; needs careful testing).

## Frontend Pages (To be ported from `apps/web` and `_reference/app`)

This is a Phase 3 task. The frontend pages will be consolidated from:
- `apps/web/src/app/` (15 pages)
- `_reference/app/app/` (102 pages)

Into a unified page structure under `apps/workspace/src/app/`.

## Shared Components

Extract shared UI components into `packages/design-system/` for use across all apps.

## Local Development

```bash
# Install dependencies
pnpm install

# Run workspace app
pnpm --filter @integratewise/workspace dev

# Run API backend (separate terminal)
pnpm --filter @integratewise/api dev
```
